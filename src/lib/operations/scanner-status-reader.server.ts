import { constants } from "node:fs";
import { lstat, open } from "node:fs/promises";
import { dirname } from "node:path";
import {
  assessScannerStatus,
  parseScannerStatus,
  SCANNER_STATUS_PATH,
  type ScannerProvider,
  type ScannerStatusAssessment,
} from "./scanner-status.ts";

// Web reads one fixed, scanner-owned observation. No credentials or provider I/O.
export async function readScannerStatus(
  expectedProvider: ScannerProvider,
  path = SCANNER_STATUS_PATH,
  now = Date.now(),
  expectedUid = process.getuid?.(),
): Promise<ScannerStatusAssessment> {
  try {
    const directory = await lstat(dirname(path));
    if (
      !directory.isDirectory() ||
      directory.isSymbolicLink() ||
      directory.uid !== expectedUid ||
      (directory.mode & 0o077) !== 0
    )
      return { ready: false, reason: "unsafe" };
    const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW);
    try {
      const info = await file.stat();
      if (
        !info.isFile() ||
        info.nlink !== 1 ||
        info.uid !== expectedUid ||
        (info.mode & 0o777) !== 0o600 ||
        info.size > 2048
      )
        return { ready: false, reason: "unsafe" };
      const content = await file.readFile({ encoding: "utf8" });
      if (Buffer.byteLength(content) > 2048) return { ready: false, reason: "unsafe" };
      try {
        return assessScannerStatus(parseScannerStatus(content), expectedProvider, now);
      } catch {
        return { ready: false, reason: "malformed" };
      }
    } finally {
      await file.close();
    }
  } catch (error) {
    return {
      ready: false,
      reason: (error as NodeJS.ErrnoException).code === "ENOENT" ? "missing" : "io_error",
    };
  }
}
