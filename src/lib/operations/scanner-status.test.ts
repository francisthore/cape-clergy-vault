import { afterEach, describe, expect, it, vi } from "vitest";
import { mkdtemp, chmod, writeFile, rm, symlink } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readScannerStatus } from "./scanner-status-reader.server";
import {
  assessScannerStatus,
  parseScannerStatus,
  scannerReadinessFromStatus,
  type ScannerStatus,
} from "./scanner-status";
import { ScannerReadinessPublisher } from "../../../scripts/scanner-readiness-publisher";

const now = 1_800_000_000_000;
const fresh: ScannerStatus = {
  version: 1,
  provider: "bouncer",
  workerState: "running",
  workerObservedAt: now - 1_000,
  providerState: "usage_available",
  providerObservedAt: now - 10_000,
};
const directories: string[] = [];
async function fixture() {
  const directory = await mkdtemp(join(tmpdir(), "cape-scanner-status-"));
  directories.push(directory);
  await chmod(directory, 0o700);
  return { directory, path: join(directory, "readiness.json") };
}
afterEach(async () => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  await Promise.all(
    directories.splice(0).map((directory) => rm(directory, { recursive: true, force: true })),
  );
});

describe("keyless scanner worker status", () => {
  it("requires fresh worker and authenticated quota-endpoint evidence", () => {
    expect(assessScannerStatus(fresh, "bouncer", now)).toEqual({ ready: true, reason: "ready" });
    expect(assessScannerStatus(undefined, "bouncer", now).reason).toBe("missing");
    expect(assessScannerStatus({ ...fresh, provider: "clamav" }, "bouncer", now).reason).toBe(
      "provider_mismatch",
    );
    expect(
      assessScannerStatus({ ...fresh, workerObservedAt: now - 46_000 }, "bouncer", now).reason,
    ).toBe("worker_stale");
    expect(
      assessScannerStatus({ ...fresh, providerObservedAt: now - 361_000 }, "bouncer", now).reason,
    ).toBe("provider_stale");
    expect(
      assessScannerStatus({ ...fresh, workerObservedAt: now + 1 }, "bouncer", now).reason,
    ).toBe("worker_stale");
    expect(assessScannerStatus({ ...fresh, workerState: "starting" }, "bouncer", now).reason).toBe(
      "worker_not_running",
    );
    for (const providerState of ["unavailable", "throttled", "quota_exhausted"] as const)
      expect(assessScannerStatus({ ...fresh, providerState }, "bouncer", now).ready).toBe(false);
    expect(
      assessScannerStatus(
        { ...fresh, providerState: "unverified", providerObservedAt: null },
        "bouncer",
        now,
      ).reason,
    ).toBe("provider_unverified");
  });

  it("rejects malformed or extra status fields before readiness evaluation", () => {
    expect(() => parseScannerStatus('{"provider":"bouncer"}')).toThrow();
    expect(() =>
      parseScannerStatus(JSON.stringify({ ...fresh, token: "never allowed" })),
    ).toThrow();
    expect(() =>
      parseScannerStatus(JSON.stringify({ ...fresh, workerObservedAt: "recent" })),
    ).toThrow();
    expect(() =>
      parseScannerStatus(JSON.stringify({ ...fresh, providerObservedAt: null })),
    ).toThrow();
  });

  it("rejects unsafe files and does not reveal their contents", async () => {
    const { path } = await fixture();
    expect((await readScannerStatus("bouncer", path, now)).reason).toBe("missing");
    await writeFile(path, JSON.stringify(fresh), { mode: 0o600 });
    expect(await readScannerStatus("bouncer", path, now)).toEqual({ ready: true, reason: "ready" });
    await chmod(path, 0o644);
    expect((await readScannerStatus("bouncer", path, now)).reason).toBe("unsafe");
    await rm(path);
    await symlink("/etc/passwd", path);
    expect((await readScannerStatus("bouncer", path, now)).ready).toBe(false);
    await rm(path);
    await writeFile(path, "{private data", { mode: 0o600 });
    expect((await readScannerStatus("bouncer", path, now)).reason).toBe("malformed");
  });

  it("never invokes a Bouncer request from web and keeps ClamAV direct health", async () => {
    const direct = vi.fn(async () => ({ ready: true }));
    expect(
      await scannerReadinessFromStatus("bouncer", { ready: false, reason: "missing" }, direct),
    ).toEqual({ ready: false });
    expect(direct).not.toHaveBeenCalled();
    expect(
      await scannerReadinessFromStatus("bouncer", { ready: true, reason: "ready" }, direct),
    ).toEqual({ ready: true });
    expect(direct).not.toHaveBeenCalled();
    expect(
      await scannerReadinessFromStatus("clamav", { ready: false, reason: "missing" }, direct),
    ).toEqual({ ready: true });
    expect(direct).toHaveBeenCalledOnce();
    expect(
      await scannerReadinessFromStatus(
        "clamav",
        { ready: false, reason: "provider_mismatch" },
        direct,
      ),
    ).toEqual({ ready: false });
    expect(direct).toHaveBeenCalledOnce();
  });

  it("replaces prior ready status with starting and unverified on worker restart", async () => {
    vi.stubEnv("CAPE_SCANNER", "bouncer");
    const { path } = await fixture();
    await writeFile(path, JSON.stringify(fresh), { mode: 0o600 });
    const publisher = new ScannerReadinessPublisher({
      path,
      now: () => now,
      observeProvider: async () => "unverified",
      heartbeatMs: 1_000_000,
      providerPollMs: 1_000_000,
    });
    await publisher.start();
    expect((await readScannerStatus("bouncer", path, now)).ready).toBe(false);
    await publisher.recordCycle(0);
    expect((await readScannerStatus("bouncer", path, now)).ready).toBe(false);
    await publisher.stop();
    expect((await readScannerStatus("bouncer", path, now)).ready).toBe(false);
  });

  it("requires an independent provider observation and degrades on quota or outage", async () => {
    vi.stubEnv("CAPE_SCANNER", "bouncer");
    const { path } = await fixture();
    let observed = "usage_available" as
      "usage_available" | "quota_exhausted" | "throttled" | "unavailable";
    const publisher = new ScannerReadinessPublisher({
      path,
      now: () => now,
      observeProvider: async () => observed,
      heartbeatMs: 1_000_000,
      providerPollMs: 1_000_000,
    });
    await publisher.start();
    await publisher.recordCycle(0); // An empty success cannot create provider evidence.
    await vi.waitFor(async () => {
      expect((await readScannerStatus("bouncer", path, now)).ready).toBe(true);
    });
    for (const state of ["quota_exhausted", "throttled", "unavailable"] as const) {
      observed = state;
      await publisher.observeProvider();
      expect((await readScannerStatus("bouncer", path, now)).ready).toBe(false);
    }
    await publisher.recordCycle(1);
    observed = "usage_available";
    await publisher.observeProvider();
    expect((await readScannerStatus("bouncer", path, now)).reason).toBe("worker_not_running");
    await publisher.stop();
  });
});
