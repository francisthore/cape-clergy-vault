import { randomUUID } from "node:crypto";
import { constants } from "node:fs";
import { lstat, open, rename, unlink } from "node:fs/promises";
import { dirname } from "node:path";
import { BouncerFailure, BouncerScanner } from "../src/lib/scanning/bouncer.server.ts";
import { configuredScanner, selectedScannerProvider } from "../src/lib/scanning/scanner.server.ts";
import {
  SCANNER_STATUS_PATH,
  type ProviderState,
  type ScannerStatus,
} from "../src/lib/operations/scanner-status.ts";

const HEARTBEAT_MS = 15_000;
const PROVIDER_POLL_MS = 300_000;
const PROVIDER_TIMEOUT_MS = 10_000;

async function writeStatus(path: string, status: ScannerStatus) {
  const directory = await lstat(dirname(path));
  if (
    !directory.isDirectory() ||
    directory.isSymbolicLink() ||
    directory.uid !== process.getuid?.() ||
    (directory.mode & 0o077) !== 0
  )
    throw Error("Unsafe scanner status directory");
  const temporary = `${path}.${randomUUID()}.tmp`;
  let created = false;
  try {
    const file = await open(
      temporary,
      constants.O_CREAT | constants.O_EXCL | constants.O_WRONLY | constants.O_NOFOLLOW,
      0o600,
    );
    created = true;
    try {
      await file.writeFile(JSON.stringify(status));
      await file.sync();
    } finally {
      await file.close();
    }
    await rename(temporary, path);
    created = false;
  } finally {
    if (created) await unlink(temporary).catch(() => undefined);
  }
}

async function probeBouncerUsage(signal: AbortSignal): Promise<ProviderState> {
  try {
    const scanner = configuredScanner();
    if (!(scanner instanceof BouncerScanner)) return "unverified";
    const usage = await scanner.usage(signal);
    return usage.used < usage.limit ? "usage_available" : "quota_exhausted";
  } catch (error) {
    return error instanceof BouncerFailure && error.category === "quota"
      ? "throttled"
      : "unavailable";
  }
}

export class ScannerReadinessPublisher {
  private readonly options: {
    path?: string;
    now?: () => number;
    observeProvider?: (signal: AbortSignal) => Promise<ProviderState>;
    heartbeatMs?: number;
    providerPollMs?: number;
    onFailure?: () => void;
  };
  private state: ScannerStatus;
  private pendingWrite: Promise<void> = Promise.resolve();
  private heartbeatTimer?: NodeJS.Timeout;
  private providerTimer?: NodeJS.Timeout;
  private probing = false;
  private stopped = false;

  constructor(
    options: {
      path?: string;
      now?: () => number;
      observeProvider?: (signal: AbortSignal) => Promise<ProviderState>;
      heartbeatMs?: number;
      providerPollMs?: number;
      onFailure?: () => void;
    } = {},
  ) {
    this.options = options;
    this.state = {
      version: 1,
      provider: selectedScannerProvider(),
      workerState: "starting",
      workerObservedAt: this.now(),
      providerState: "unverified",
      providerObservedAt: null,
    };
  }

  private now() {
    return (this.options.now ?? Date.now)();
  }

  private publish() {
    const snapshot = { ...this.state };
    const next = this.pendingWrite.then(() =>
      writeStatus(this.options.path ?? SCANNER_STATUS_PATH, snapshot),
    );
    this.pendingWrite = next.catch(() => undefined);
    return next;
  }

  private async heartbeat() {
    if (this.stopped) return;
    this.state.workerObservedAt = this.now();
    await this.publish();
  }

  async observeProvider() {
    if (this.stopped || this.probing || this.state.provider !== "bouncer") return;
    this.probing = true;
    try {
      const signal = AbortSignal.timeout(PROVIDER_TIMEOUT_MS);
      const state = await (this.options.observeProvider ?? probeBouncerUsage)(signal);
      this.state.providerState = state;
      this.state.providerObservedAt = state === "unverified" ? null : this.now();
      await this.publish();
    } catch {
      this.state.providerState = "unavailable";
      this.state.providerObservedAt = this.now();
      await this.publish().catch(() => this.options.onFailure?.());
    } finally {
      this.probing = false;
    }
  }

  async start() {
    await this.publish();
    this.heartbeatTimer = setInterval(() => {
      void this.heartbeat().catch(() => this.options.onFailure?.());
    }, this.options.heartbeatMs ?? HEARTBEAT_MS);
    this.heartbeatTimer.unref();
    this.providerTimer = setInterval(() => {
      void this.observeProvider().catch(() => this.options.onFailure?.());
    }, this.options.providerPollMs ?? PROVIDER_POLL_MS);
    this.providerTimer.unref();
    void this.observeProvider().catch(() => this.options.onFailure?.());
  }

  async recordCycle(exitCode: number) {
    if (this.stopped) return;
    this.state.workerState = exitCode === 0 ? "running" : "failed";
    this.state.workerObservedAt = this.now();
    await this.publish();
  }

  async stop() {
    if (this.stopped) return;
    this.stopped = true;
    clearInterval(this.heartbeatTimer);
    clearInterval(this.providerTimer);
    this.state.workerState = "stopping";
    this.state.workerObservedAt = this.now();
    await this.publish();
  }
}
