// Private, keyless worker-to-web observation. This is monitoring evidence only:
// authorization, scan verdicts, reservations, and confidential decisions never use it.
export const SCANNER_STATUS_PATH = "/run/cape-vault/scanner/readiness.json";
export const WORKER_STATUS_MAX_AGE_MS = 45_000;
export const PROVIDER_STATUS_MAX_AGE_MS = 360_000;

export type ScannerProvider = "clamav" | "bouncer";
export type WorkerState = "starting" | "running" | "failed" | "stopping";
export type ProviderState =
  "unverified" | "usage_available" | "quota_exhausted" | "throttled" | "unavailable";

export type ScannerStatus = {
  version: 1;
  provider: ScannerProvider;
  workerState: WorkerState;
  workerObservedAt: number;
  providerState: ProviderState;
  providerObservedAt: number | null;
};

export type ScannerStatusAssessment = {
  ready: boolean;
  reason:
    | "ready"
    | "missing"
    | "malformed"
    | "unsafe"
    | "io_error"
    | "provider_mismatch"
    | "worker_stale"
    | "worker_not_running"
    | "provider_unverified"
    | "provider_stale"
    | "provider_unavailable"
    | "quota_exhausted"
    | "throttled";
};

const workerStates = new Set<WorkerState>(["starting", "running", "failed", "stopping"]);
const providerStates = new Set<ProviderState>([
  "unverified",
  "usage_available",
  "quota_exhausted",
  "throttled",
  "unavailable",
]);
const keys = [
  "version",
  "provider",
  "workerState",
  "workerObservedAt",
  "providerState",
  "providerObservedAt",
] as const;

export function parseScannerStatus(raw: string): ScannerStatus {
  if (raw.length > 2048) throw Error("Malformed scanner status");
  const value: unknown = JSON.parse(raw);
  if (!value || typeof value !== "object" || Array.isArray(value))
    throw Error("Malformed scanner status");
  const record = value as Record<string, unknown>;
  if (
    Object.keys(record).length !== keys.length ||
    keys.some((key) => !Object.hasOwn(record, key)) ||
    record["version"] !== 1 ||
    (record["provider"] !== "clamav" && record["provider"] !== "bouncer") ||
    !workerStates.has(record["workerState"] as WorkerState) ||
    !providerStates.has(record["providerState"] as ProviderState) ||
    typeof record["workerObservedAt"] !== "number" ||
    !Number.isSafeInteger(record["workerObservedAt"]) ||
    record["workerObservedAt"] < 0 ||
    (record["providerObservedAt"] !== null &&
      (typeof record["providerObservedAt"] !== "number" ||
        !Number.isSafeInteger(record["providerObservedAt"]) ||
        record["providerObservedAt"] < 0)) ||
    (record["providerState"] === "unverified") !== (record["providerObservedAt"] === null)
  )
    throw Error("Malformed scanner status");
  return record as ScannerStatus;
}

export function assessScannerStatus(
  status: ScannerStatus | undefined,
  expectedProvider: ScannerProvider,
  now = Date.now(),
): ScannerStatusAssessment {
  if (!status) return { ready: false, reason: "missing" };
  if (status.provider !== expectedProvider) return { ready: false, reason: "provider_mismatch" };
  if (status.workerObservedAt > now || now - status.workerObservedAt > WORKER_STATUS_MAX_AGE_MS)
    return { ready: false, reason: "worker_stale" };
  if (status.workerState !== "running") return { ready: false, reason: "worker_not_running" };
  if (status.providerState === "unverified") return { ready: false, reason: "provider_unverified" };
  if (
    status.providerObservedAt === null ||
    status.providerObservedAt > now ||
    now - status.providerObservedAt > PROVIDER_STATUS_MAX_AGE_MS
  )
    return { ready: false, reason: "provider_stale" };
  if (status.providerState === "quota_exhausted")
    return { ready: false, reason: "quota_exhausted" };
  if (status.providerState === "throttled") return { ready: false, reason: "throttled" };
  if (status.providerState === "unavailable")
    return { ready: false, reason: "provider_unavailable" };
  return { ready: true, reason: "ready" };
}

export async function scannerReadinessFromStatus(
  provider: ScannerProvider,
  worker: ScannerStatusAssessment,
  directClamAvHealth: () => Promise<{ ready: boolean }>,
): Promise<{ ready: boolean }> {
  if (provider === "bouncer") return { ready: worker.ready };
  // ClamAV preserves its direct daemon probe. A present, incompatible or unsafe
  // worker observation still blocks a false cross-provider ready result.
  if (["provider_mismatch", "malformed", "unsafe", "io_error"].includes(worker.reason))
    return { ready: false };
  return directClamAvHealth();
}
