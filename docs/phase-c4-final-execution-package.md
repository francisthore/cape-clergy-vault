# Phase C4 final production execution package

**Prepared 10 December 2026 and not yet executed in production.**

- **Read-only batch A is ready to run.**
- **Every other batch is NO-GO** until its named inputs and approvals exist.

This package follows on from the [C3 consolidated package](phase-c3-consolidated-production-package.md), the [C2 gate matrix](phase-c2-production-acceptance-reconciliation.md) and the [V1 deployment record](v1-production-deployment-record.md). It does not replace any of them.

**Candidate and approvals:**

- The application candidate is unchanged: `.local/releases/cape-vault-v1-HuhIjVVN.tar.gz`, SHA-256 `5eb1351294c7538bd21823e27f4df7073540cba90ee3d5446c336922a2db2d4e`. It is already on the VPS and has been verified there.
- No application change was needed, so there is no rebuild.
- Node provenance remains credited.
- Confidential processing stays disabled.
- Revd Chesnay and Michel's deployment approval is operator-reported. It is not a written privacy, retention or processing decision.

## Corrected predeployment failure (Workstream A)

**What failed.** The production run of revision 1 reported `ValueError: namespace init unavailable` and `FINAL_PRE|host_preflight|FAIL`.

**Root cause: a defect in the verification script, not an isolation defect.**

- Revision 1 required each unit's namespace PID 1 to run as `cape-vault-storage`.
- That is true only for web and scanner. Approval runs as `cape-vault-approval` and reviewer as `cape-vault-reviewer`, through `setpriv --reuid`.
- So web and scanner passed and approval failed. This matches the unit templates and the C3 namespace evidence.
- No race, cgroup or namespace logic fault was found.

**Revision 2 of `01-readonly-predeployment.sh`:**

- **Identity checks.** It cross-checks each unit's systemd `User=` against a fixed per-unit map. It requires exactly one process in the unit cgroup whose `NSpid` ends in namespace PID `1`, and that process must have:
  - the expected UID
  - the pinned Node executable
  - a PID namespace different from the host's
  - all five capability sets at zero
  - `NoNewPrivs=1`
  - seccomp mode 2
- **Retries.** It retries at most three times, one second apart, and only when a process exits during the scan or no candidate exists yet. An ambiguous candidate or a wrong identity fails at once.
- **Status directory, web and scanner.** It still requires the scanner status directory to be read-only and readable from web's namespace, and read-write from scanner's.
- **Status directory, approval and reviewer.** These are now checked negatively. From their own namespace, as their own UID, access must be denied (or the path must be absent).

Acceptance is stricter than before, not weaker. The check still observes mounts and access, not a write-denial experiment. That limitation is the same one C3 recorded.

## Batches and GO/NO-GO

All scripts live under the Git-ignored `.local/production-verification/final/`. Each script:

- runs Bash with `-euo pipefail` and turns off `set -x` tracing and pagers
- checks the host (`vm400masc`) and root, except script 40, which refuses to run on the VPS
- bounds external calls
- prints only fixed, allow-listed `PREFIX|key|value` lines

| Batch | Scripts | Kind | Verdict |
| --- | --- | --- | --- |
| A | 01, 10 | Read-only | **GO** |
| B | 11 | Guarded read-only database and storage report (transient operator unit, owner credential) | **GO when the operator approval reference exists** |
| C | 20 `install-backup` → 21 `--approved-manual` → 40 `pull-verify` → 40 `restore-drill` (off-host) → 20 `enable-backup-timer` | Controlled backup and recovery | **NO-GO** until custody inputs and approvals exist |
| D | 31 `--approved-observation [--generate-web-load]` | Controlled capacity observation | **NO-GO**: host CPU pressure (avg10 61.91%) fails the precondition. The script refuses to start load |
| E | 20 `install-monitor` → 24 `--synthetic-alert` / `--acknowledge` → 20 `enable-monitor-timer` | Controlled monitoring and alerting | **NO-GO** until the alert route, on-call roles and exercise approval exist |
| F | 02 → 04 → (09 only if separately approved) | Release activation, acceptance and rollback (unchanged from C3) | **NO-GO** until gates L01–L16 and G01–G05 are signed |

**Superseded scripts.**

- Script 10 supersedes 05, 06 and 30 for this batch. Script 30 has been kept, with its contract corrected:
  - The duplicate `pids_max` key is now `pids_limit` (the limit) alongside `pids_events_max_cumulative` (the event counter).
  - All cumulative counters now carry a `_cumulative` suffix.
- Script 08 is local only.
- Script 40 runs only on the off-host custody machine.
- Neither 08 nor 40 is transferred to the VPS.

### Script digests

| Script | SHA-256 |
| --- | --- |
| `01-readonly-predeployment.sh` | `c9f5e02ddf78a2f2854f00d65beab7eaa522c3e09812e26e689fcb76008d41cc` |
| `02-controlled-release-activation.sh` | `45aca5eb1571d5111a5ada9fc7e1675ca7757a8211bb95de46be00839bebd689` |
| `04-readonly-postdeployment-acceptance.sh` | `9796f8294bf317d0c328bda92ce090333157667d4feccc669eea134837a63bd3` |
| `08-local-node-provenance.sh` | `7e60db70120931fb36adcdd5f067cba33e240dcb23754ddaaa41e30427b204e1` |
| `09-controlled-rollback.sh` | `12ac010ad0154f6f55124a7a321ee3538789d2cb9244b6bc7756180ca85f4d19` |
| `10-readonly-consolidated-diagnostic.sh` | `aa892a54425d59141d0b61fec07c8d9d37d793a7c5fc3c0996517bccd2769c11` |
| `11-guarded-readonly-operations-report.sh` | `b1154fc462979495e57a6b9962f8aaf806296a94c43ae4be35733fca9a646179` |
| `20-controlled-operations-install.sh` | `10cb0f4712258db97099dd29de4bbe3f3fd9dacb82e99f30c0cad7dd26060608` |
| `21-cape-vault-backup.sh` (pinned in 20) | `5d8c4b830a274456460eaf6040db0a93be34275f4fa5c239943bfba033f03db2` |
| `24-cape-vault-monitor.sh` (pinned in 20) | `b9bf5f0a3f4d6142a103197cb256212a651ed9101bf8cba70057b67928c11eb9` |
| `30-readonly-capacity-baseline.sh` | `c890cf04fd96081d5f125751124fe29d332cdb837c7798b482ad477345e5a96a` |
| `31-controlled-capacity-observer.sh` | `e54231cd768a024c11d6f535d6af004523a0350a63f2bc710d54d963566e07eb` |
| `32-readonly-c1b-evidence-index.sh` | `694e8f6d6b171b6d5703d422350a7fe00b77a5b06731e7c34412eea8f4d3512d` |
| `40-offhost-backup-custody.sh` | `fb4c7772cefb7d11a715bb231da4150805665274f0d9502ff241c264333a3847` |

### Local validation

**Static checks.** All 16 scripts pass `bash -n` and ShellCheck 0.8.0 at `-S style`. All 29 embedded Python blocks compile. No script contains secret literals.

**Disposable local PostgreSQL cluster (socket only, all 41 migrations applied):**

- The SQL in 11 and 21 ran successfully: identity and marker, read-only transaction, 41 ledger rows, 30 RLS tables, 35 exact row counts.
- Script 21's emulated pair was encrypted only to the custodian's encryption subkey. There was no literal packet and no secret key on the "host".
- Script 40 `pull-verify` reported `OFFHOST_CIPHERTEXT_VERIFIED`.
- Script 40 `restore-drill` passed:
  - ledger fingerprint and rows matched, with 0 of 35 row-count mismatches
  - the attempt to delete from audit was rejected with `55000`
  - objects reconciled
  - the workspace was destroyed
  - the result was `LOCAL_TEST_ONLY_PG17_NOT_ACCEPTANCE_EVIDENCE`
- Negative controls all failed closed and left no scratch data:
  - tampered ciphertext was quarantined
  - a receipt digest mismatch failed
  - tampered ciphertext with a matching digest failed at decryption
  - the wrong key failed at decryption
  - an object changed after hashing failed the manifest check
- Script 20's key gate accepted the correct fingerprint, refused a wrong one and detected secret-key material.

**Still unproven locally.** Systemd, cgroup v2, PSI, namespaces and journal behaviour in 01, 10, 11, 21, 24 and 31 can only be proven on the VPS.

## Backup and recovery (Workstream B, highest priority)

### Design

1. **Consistency.** The runner quiesces only the active Cape units and confirms their cgroups are empty. It then records a `REPEATABLE READ READ ONLY` cutoff that requires zero Cape service sessions and zero other operator sessions. Shared PostgreSQL and neighbours are never stopped.
2. **Database dump.** `pg_dump --format=custom --no-owner --no-acl` runs through the guarded `cape-vault-operator` transient unit (PG16 client only), followed by a `pg_restore --list` check.
3. **Objects and manifests.** It records a SHA-256 manifest of the objects, the release manifest, exact row counts for every application, auth and migration table, and the ledger fingerprint.
4. **Encryption.** It builds a POSIX tar and encrypts it with GnuPG public-key encryption (AES-256) to one custodian fingerprint.
   - The host keyring must contain exactly one usable encryption public key and **no secret key**.
   - The runner verifies that the ciphertext targets only that encryption subkey.
5. **Receipt.** The receipt holds no names: identifiers, times, counts, digests and tool versions only. Ciphertext and receipt are written as `.partial` files, then moved atomically.
6. **Off-host custody (pull model).** The off-host machine pulls through a `cape-backup-pull` account restricted to `restrict,from=<IP>,command="rrsync -ro …/outbox"` with pinned host keys. The VPS holds no credential for the off-host machine.
7. **Isolated restore.** It runs off-host into a new, socket-only PG16 cluster in encrypted scratch space, with `--single-transaction --no-owner --no-acl`. It then verifies ledger, rows, RLS, append-only audit and object reconciliation, and reports measured RTO and RPO. It never connects to production, and scanner and mail never start.
8. **Scheduling and monitoring.**
   - The daily timer stays installed but disabled until one approved manual backup has been verified off-host.
   - The monitor alerts on backup age (default 26 h), failed runs and backup-volume space once the timer is enabled.

**What it refuses to do:** restore over production, keep a decryption key on the VPS, print documents, credentials or keys, or install schedules without an approval reference.

### RPO/RTO proposal (for adoption, not adopted)

These figures are proposals for the responsible office to adopt.

- **RPO:** at most 24 h plus pull lag, using one daily backup.
- **RTO:** the off-host drill measures restore and verification time. Production RTO also needs approved host recovery and release reinstatement steps, which this drill does not measure.

Adoption belongs in the [privacy approval register](privacy-approval-register.md) together with retention and holds.

## Shared-host capacity (Workstream C)

**Baseline:** MemoryHigh 512 MiB, MemoryMax 640 MiB, about 206 MiB in use, host CPU pressure avg10 61.91%, 199 cumulative throttle events, and 50 of 64 slice tasks. Neighbours had not been assessed.

**Diagnostic method (script 10, `CAP` section). It does not assume Cape is the cause.**

- **Limits.** It reports effective `cpu.max`, `cpu.weight`, `pids.max` and `memory.*` for the parent, the slice and each unit.
- **Cumulative counters versus rates.** It labels cumulative counters `_cumulative`. Separately, over a sampled 30–180 s window, it reports:
  - `/proc/stat` busy, steal and iowait
  - PSI change
  - per-level CPU percentage
  - throttled periods and milliseconds
  - the peak PIDs count, sampled every second
- **Who is using the CPU.** It lists the top 12 cgroups by CPU, by name only, so a neighbour or Cape origin is visible.
- **Other observations:**
  - per-unit process and thread counts
  - the state of nominated neighbour units
  - PM2 aggregates (cgroup leaf, child count, threads, RSS, CPU) without arguments or environment
  - host memory
- **Decision key.** It emits `capacity_exercise_precondition` with explicit `BLOCKED_*` reasons.

**Rules for changing limits.**

- No limit is raised without measured evidence and explicit approval.
- Script 31 refuses to start load when any of these hold:
  - CPU avg60 ≥ 25 or avg10 ≥ 40
  - steal ≥ 5%
  - slice tasks > 75%
  - MemAvailable < 1.5 GiB
- Script 31 aborts and cleans up on any of these:
  - new OOM, max or PIDs events
  - PIDs at or above 90% of the limit
  - sustained host CPU pressure or slice throttling
  - neighbour drift, or neighbour latency more than 3× baseline p95 (and above 500 ms)
  - a synthetic error rate above 5%

The 24–48 h observation of the real units under real use remains required.

## Monitoring (Workstreams D and E)

### Passive checks (batches A and B)

- **Script 10, `OPS` section.** Over seven days of `worker.cycle` journal events, it reports failure counts, the longest run of consecutive failures, gaps and exit codes. The last ten failures are classified into fixed categories (time, exit code and category only).
- **Script 11.** It reports:
  - scan queue state and oldest age, exhausted jobs, expired leases and seven-day failure categories
  - `scanner_budget`, the source of Bouncer usage without any provider call
  - notification pending, oldest, exhausted, retrying and delivered-after-retry counts, plus `last_error` categories
  - audit error counts and document totals
  - storage-inventory issue counts (run as the storage UID)

**Incident closure is never inferred from later success.** OPS-2026-12-10-01 stays open in the [maintenance register](v1-support-and-feedback.md).

### Active checks (batch E, separately approved)

Batch E installs `cape-vault-monitor` (5-minute timer, disabled until approved). It checks:

- units and worker freshness
- readiness
- storage space and inodes
- backup age and last run
- new cgroup events
- host memory

Alerts are deduplicated, repeat every 6 h and send a RECOVERED message when they clear. A failure to deliver an alert exits non-zero. The approved synthetic alert and the role-bound acknowledgement provide the delivery and acknowledgement evidence.

The Bouncer key stays only in the scanner. A live provider call or a quota exercise needs its own window.

## C1b route (Workstream E)

**The shortest legitimate route is Path P: an independent reviewer signs a residual-risk acceptance.**

- **New evidence.** Script 10's `NS` section adds the names-only observation of the credential directory inside each unit's namespace that requirement 5 asks for. It reports counts and a value for `c1b_observation`:
  - `PROJECTION_HIDES_SIBLINGS_MASK_NOT_EXERCISED`
  - `SIBLINGS_PRESENT_MASKED_AND_DENIED_REVIEW_FOR_ATTRIBUTION`
  - `STOP_SIBLING_VISIBLE_NOT_MASKED`
- **What the reviewer inspects.** The reviewer reads that observation together with script 32's evidence index and the Case 004 primary evidence.
- **No self-acceptance.** The script always prints `c1b_acceptance|NOT_CLAIMED_INDEPENDENT_REVIEW_REQUIRED`. Implementation self-review is not acceptance.
- **Path S is not prepared.** It is needed only if the reviewer rejects Path P.

## Activation and rollback (Workstream F)

The sequence is unchanged from C3 steps 5–7: script 02 under signed attestations, then 04 with the approved HTTPS origin, then 09 only under a separate rollback approval.

Before activation, batch C must have produced a verified off-host backup no older than the window start, and its restore drill must have passed.

### Minimum device and accessibility checklist

Use disposable accounts and synthetic PDFs. Record the device, browser and assistive-technology versions.

1. Sign-in and sign-out on a physical iOS Safari device and a physical Android Chrome device. Local data must be cleared after sign-out.
2. A clergy upload of a PDF up to 4 MiB, plus rejection of an oversized file, with an accessible error message.
3. Reviewer assignment, then **Accept Submission** with notes both below and above any length limit. Record UX-2026-12-10-01 behaviour with VoiceOver and TalkBack.
4. An authenticated PDF download through the private streaming service. Anonymous and expired-session access must be denied.
5. Keyboard-only and 200% zoom pass on desktop for the submission, review and repository pages.

## Governance decisions required (consolidated)

| # | Decision | Owner | Blocks |
| --- | --- | --- | --- |
| G-1 | Backup custodian, OpenPGP key generation off the VPS, recovery-copy custody and separation | Responsible office | C |
| G-2 | Off-host machine, its location and jurisdiction, access holders, encryption at rest | Responsible office and infrastructure | C |
| G-3 | Scratch-encryption policy on the VPS (attested encrypted volume, or accepted host-disk risk) | Infrastructure | C |
| G-4 | Quiesce window and `OnCalendar` schedule | Service owner | C |
| G-5 | Retention schedule for backup copies, holds and disposal authority | Information Officer or delegated office | C, F |
| G-6 | Adoption of RPO and RTO | Service owner | C, F |
| G-7 | Alert command and route, on-call primary and deputy, escalation | Operations | E, F |
| G-8 | Neighbour units, probe URLs, PM2 owner observer, stop owner | Host owner | D |
| G-9 | Capacity tier decision covering all four services (keep 512/640 MiB or a measured change) | Service owner and host owner | D, F |
| G-10 | Independent C1b Path P reviewer and signed residual-risk acceptance | Independent reviewer | F |
| G-11 | Written privacy, processing, retention and rights decisions, and the notice and acknowledgement decision | Responsible office | F |
| G-12 | Restricted investigation of historic confidential provider IDs | Responsible office | Confidential use (stays disabled) |
| G-13 | Provider windows: Bouncer usage call at activation, Resend message classes | Service owner and providers | F |
| G-14 | Final exposure, rollback authority and real-clergy launch | Named approvers | F |

## Stop conditions

Stop the batch and preserve its output on any of the following:

- any `FAIL`, `STOP_*` or `BLOCKED_*` value
- a digest mismatch
- an identity or namespace discrepancy
- a sibling credential that is visible but not masked
- a ledger or marker mismatch
- a ciphertext that is not bound to the custodian subkey
- a secret key found on the VPS
- a restore verification failure
- a capacity abort
- an alert delivery failure
- a missing approval

Do not relax a mount, grant, limit, scan gate or confidential control to clear a stop.
