# Phase C4 final production execution package

**Revision 2, 10 December 2026.** This revision makes Cloudflare R2 the off-site backup store.

Status at a glance:

- **Batches A and B have passed in production.** The operator reported the results.
- **The backup/R2, monitoring and release batches are prepared.** Each one still needs the approvals listed for it.
- **The controlled capacity exercise is deferred.** It waits for the planned VPS upgrade.

This package follows on from the [C3 consolidated package](phase-c3-consolidated-production-package.md), the [C2 gate matrix](phase-c2-production-acceptance-reconciliation.md) and the [V1 deployment record](v1-production-deployment-record.md). It does not replace them.

The application candidate is unchanged: `.local/releases/cape-vault-v1-HuhIjVVN.tar.gz`, SHA-256 `5eb1351294c7538bd21823e27f4df7073540cba90ee3d5446c336922a2db2d4e`.

- It has already been transferred to the VPS and verified there.
- No application defect was found, so the candidate has not been rebuilt.
- Node provenance passed, and the provider-aware Bouncer readiness correction is included.
- Confidential processing stays disabled.

Revd Chesnay and Michel's deployment approval was reported by the operator. It is not a written privacy, retention, processing or storage decision.

## Production evidence received (operator-reported)

### Batch A: read-only

- The corrected predeployment check passed.
- All four namespace identities passed: one PID 1 per unit, with the expected UID, pinned Node, separate PID namespace, no capabilities, `NoNewPrivs` set and seccomp mode 2.
- The credential-isolation and scanner status-directory restrictions passed.
- The immutable release archive digest passed.

### Batch B: guarded read-only report

The report ran at 2026-12-10T17:21:58Z. Its evidence is in `/root/cape-final-evidence/20261210T172158Z-11`.

| Area | Result |
| --- | --- |
| Maintenance audit | Exit code 0 |
| Database | PostgreSQL 16; 41 applied migrations; 30 RLS application tables |
| Identity checks | Database identity and read-only transaction passed |
| Scanning | No exhausted or outstanding scan jobs; no expired scanner leases; scanner budget not blocked |
| Notifications | No pending or exhausted jobs |
| Storage | Three available documents; zero storage-inventory findings; zero unknown objects |
| Confidential scanning | Zero active decisions |

**Approval reference for the Batch B run.** The 17:21:58Z run printed `approval_reference_present|YES`, so a reference was supplied. That revision of script 11 did not store the value.

- Copy the reference into the restricted acceptance record from the operator's own approval record. No value is assumed here.
- If the operator exported the reference in the deploy shell, `grep -ho 'CAPE_OPERATOR_REPORT_APPROVAL_REF=[A-Za-z0-9._-]*' ~/.bash_history | tail -1` shows it. The value is not secret.
- Script 11 now writes the reference to `approval-reference.txt` in each new evidence directory.

## Off-site backup design: Cloudflare R2

MTS selected Cloudflare R2. The operator reports the following setup, done without uploading any production data:

- bucket `cape-vault-backups`
- rclone remote `r2-cape-vault`, configured in `/etc/cape-vault/backup/rclone.conf` (mode 0600, directory 0700)
- dedicated bucket-scoped credentials
- public access disabled
- a successful listing

The scripts below check this configuration in place. They never read or print it. The OneStop Kitchen R2 backups are not touched.

### Backup flow (`cape-vault-backup`, script 21 revision 2)

1. **Quiesce.** Stop the four Cape units only. Shared PostgreSQL and the neighbouring services keep running. Confirm the Cape cgroups are empty and that no Cape or other operator database sessions exist.
2. **Cut-off record.** Record the cut-off time, the ledger fingerprint and exact row counts.
3. **Dump and manifest.** Run `pg_dump` (PG16, custom format) through the guarded transient operator unit. Take a SHA-256 manifest of every private object.
4. **Encrypt.** Build one tar stream and encrypt it with OpenPGP to the custodian's public key only.
   - The host keyring must hold exactly one usable public encryption key.
   - It must hold no secret key.
   - The key must not expire within 14 days.
   - The resulting ciphertext must name only the custodian's encryption subkey and contain no literal packet.
5. **Resume and receipt.** Restart the units. Write a receipt containing no names, and move both the ciphertext and the receipt into place atomically.
6. **Upload to R2.** This step runs only after the configuration records an approved upload reference.
   - Each local pair not yet uploaded is copied with `rclone copyto --immutable` to `cape-vault/v1/<YYYY>/<MM>/cape-vault-<UTC id>.tar.gpg`.
   - The receipt is uploaded last and acts as the completeness marker.
   - Each object is read back in full and compared by size and SHA-256.
   - Nothing is ever deleted, moved or synchronised in R2.
   - An interrupted upload is retried on the next run. If an object already exists with different content, the run fails.
   - rclone runs with an empty environment, and its diagnostics go to a root-only file that is never printed.
7. **Local retention.** Seven days by default. A pair is removed locally only after it has been verified in R2. The newest pair is always kept.
8. **Overlap and failure recording.**
   - A shared lock on `/run/lock/cape-vault-backup.lock` stops runs overlapping. The monitor's queue probe takes the same lock.
   - Every failure writes its category to `state/last-failure`, and the monitor turns that into an alert.
9. **Synthetic check before any real upload.** `--r2-synthetic-check` uploads random data encrypted to the custodian, reads it back, retries idempotently and confirms that tooling refuses a different-content overwrite. With `CAPE_R2_DELETE_PROBE=YES` it also tests whether an R2 bucket lock refuses deletion.

### Recovery workstation (scripts 40 and 41)

The operator workstation holds the recovery key and a **separate read-only R2 token** (Object Read only, scoped to the bucket).

- **`41 create-key`** creates an `ed25519` certify-only primary key with a `cv25519` encryption subkey (2-year expiry). The passphrase is entered through pinentry, and only the public key is exported for the VPS.
- **`41 export-recovery-copy`** writes the passphrase-protected secret key, revocation certificate and public key to separately held encrypted media, then proves the copy imports.
- **`40 r2-synthetic-verify`** decrypts the VPS's synthetic object with the custodian key and confirms that the workstation token cannot write.
- **`40 fetch-verify`** downloads only new pairs, verifies them against their receipts, and quarantines any mismatch or incomplete pair.
- **`40 restore-drill`** restores one verified pair into a new socket-only PG16 cluster in encrypted scratch space. It then verifies:
  - ledger, row counts and RLS
  - that an audit row cannot be deleted
  - object reconciliation

  It reports the measured RTO and RPO, then destroys all plaintext. It never connects to production.

The recovery private key never exists on the VPS.

### Proposed operating defaults (subject to approval)

| Setting | Proposal | Decision |
| --- | --- | --- |
| Schedule | Daily 02:00 `Africa/Johannesburg`. The four Cape units are briefly stopped each night; neighbours are unaffected | Service owner (G-4) |
| Local encrypted copies | 7 days, kept only after R2 verification | Responsible office (G-5) |
| R2 retention | 30 days via an R2 lifecycle rule on `cape-vault/v1/`. Recommended: a 30-day bucket-lock rule on the same prefix, with lifecycle deletion at 31 days, and incomplete multipart uploads aborted after 1 day | Responsible office and MTS (G-5, G-15) |
| Key custodian | MTS operational custodian. Passphrase and recovery media held separately | Responsible office (G-1) |
| Recovery environment | Operator workstation (PG16 binaries, rclone, GnuPG) | MTS (G-2) |
| RPO / RTO | RPO ≤ 24 h plus upload lag. RTO measured by the isolated drill plus approved host and release recovery steps | Service owner (G-6) |
| Storage jurisdiction | R2 bucket location/jurisdiction as configured by MTS, to be recorded and approved | Responsible office (G-16) |

**Effect of the bucket lock.** Without the lock rule, the VPS read/write token could delete objects; the tooling never does so. With the lock, a compromised host cannot delete or overwrite recent copies.

## Monitoring (`cape-vault-monitor`, script 24 revision 2; alert command, script 25)

### Checks, every 5 minutes

| Area | What is checked |
| --- | --- |
| Units and workers | The four units; scanner, approval and reviewer worker freshness, and three consecutive failures |
| Readiness | Loopback readiness |
| Object storage | Space and inodes |
| Backups | Backup freshness (26 h); R2 upload freshness (28 h); recorded backup, upload and verification failures; pairs not uploaded after 2 h; backup space |
| Cape slice | New OOM, max and PIDs events; `memory.high` and CPU throttling of at least 50% between checks |
| Host | Memory; CPU, memory and IO pressure (PSI) |
| TLS | Certificate chain and expiry: warning under 21 days, critical under 14 |
| Queues (hourly probe) | Scan queue age; exhausted scans or notifications; expired leases; scanner budget block; audit errors |

The hourly queue probe works like this:

- It runs one read-only aggregate query through a short-lived transient unit, using the existing root-only operator credential.
- It never runs while a backup holds the lock.
- No application service gains a credential.

### Alert delivery

- Alerts are deduplicated and repeat every 6 h. A RECOVERED message is sent when a check clears.
- An undelivered alert is retried on the next run and makes the monitor exit with code 2.
- Alerts go through `cape-vault-alert-mail`, which uses a **dedicated alerts-only Resend key** with sending access to the verified domain. That key is stored in `/etc/cape-vault/monitor/resend-alert-key` by `20 set-alert-key`, which reads it with hidden input.
- The application's EmailService and its credentials are not reused, because doing so would broaden application credential access.
- Alert text contains check names, states, host and time only. The recipient addresses are kept in a root-only configuration file.

### Synthetic alert exercise

The approved `--synthetic-alert REF` exercise followed by `--acknowledge REF` (with a role) records the send time, the acknowledgement time and the latency.

OPS-2026-12-10-01 stays open. Later successful cycles do not close it.

## Capacity decision under the canonical policy

**Policy findings.**

- The [C3 capacity package](phase-c3-host-capacity-c1b-execution-package.md) already supports *temporary retention* of the 512/640 MiB slice while evidence is collected.
- Keeping that allocation permanently needs a written decision backed by a passing controlled observation.
- [C2](phase-c2-production-acceptance-reconciliation.md) classifies L16/G03 measured capacity as *requires production verification*.
- G05 lets the responsible service owner record **accepted residual risks** in the dated final GO/NO-GO, after the independent reviewer has checked them ("approved exceptions").
- The [deployment record](v1-production-deployment-record.md) allows closure when "a permitted residual risk is accepted by the named authority in a signed record".

**Interpretation.** A time-bound residual-risk acceptance for the controlled load exercise, pending the planned VPS upgrade, is permissible. It sits in the G05 record and needs the independent reviewer's concurrence. It must state:

- that limits stay at 512/640 MiB and nothing else changes
- the exposure scope (pilot users only)
- the reassessment triggers:
  - the upgrade being completed, after which script 31 runs
  - any monitor CRITICAL on cgroup limits, OOM or memory pressure
  - a fixed expiry date
- the owner (service owner, with the host owner concurring)

**What the acceptance cannot waive.**

- The passive 24–48 h real-unit observation, which can be done now.
- Monitoring of pressure, OOM, PIDs and neighbour health.
- The stop conditions.

Script 31 continues to refuse load while CPU pressure is unsafe. No unsafe exercise is run, and the upgrade is not a prerequisite for backup, monitoring or release-preparation work.

## Batches and approval boundaries

| Batch | Steps | Status |
| --- | --- | --- |
| A, B | 01, 10, 11 | **Passed** (operator-reported). Values above. |
| C1 install | `20 install-backup` (uploads disabled) → `cape-vault-backup --r2-synthetic-check` → workstation `40 r2-synthetic-verify` | **GO on the backup-installation approval.** Synthetic data only; no production data leaves the host |
| C2 first real backup | `20 install-backup` re-run with `CAPE_R2_UPLOAD_APPROVAL_REF` → `cape-vault-backup --approved-manual` → workstation `40 fetch-verify` → `40 restore-drill` (PG16) → `20 enable-backup-timer` | **NO-GO** until G-1, G-2, G-5, G-15 and G-16 are approved and the quiesce window is agreed |
| E monitoring | `20 set-alert-key` → `20 install-monitor` (24, 25) → `24 --synthetic-alert` → `24 --acknowledge` → `20 enable-monitor-timer` | **GO on the monitoring approval** once the alert sender, recipients and dedicated key exist (G-7) |
| D capacity | 31 after the upgrade; time-bound residual-risk acceptance in G05 until then | **Deferred** |
| F release | 02 → 04 → (09 only under a separate approval) | **NO-GO** until gates L01–L16 and G01–G05 are signed |

## Script digests (`.local/production-verification/final/`)

Validation:

- All scripts pass `bash -n` and ShellCheck 0.8.0 at `-S style`.
- All 38 embedded Python programs compile.
- The three embedded Bash wrappers pass `bash -n`.
- The SQL in 11, 21 and 24 ran against a disposable migrated database.
- No script contains a secret literal.

| Script | SHA-256 | Where it runs |
| --- | --- | --- |
| `01-readonly-predeployment.sh` | `c9f5e02ddf78a2f2854f00d65beab7eaa522c3e09812e26e689fcb76008d41cc` | VPS (passed) |
| `02-controlled-release-activation.sh` | `45aca5eb1571d5111a5ada9fc7e1675ca7757a8211bb95de46be00839bebd689` | VPS, release window |
| `04-readonly-postdeployment-acceptance.sh` | `9796f8294bf317d0c328bda92ce090333157667d4feccc669eea134837a63bd3` | VPS |
| `08-local-node-provenance.sh` | `7e60db70120931fb36adcdd5f067cba33e240dcb23754ddaaa41e30427b204e1` | Workstation |
| `09-controlled-rollback.sh` | `12ac010ad0154f6f55124a7a321ee3538789d2cb9244b6bc7756180ca85f4d19` | VPS, only under a separate approval |
| `10-readonly-consolidated-diagnostic.sh` | `aa892a54425d59141d0b61fec07c8d9d37d793a7c5fc3c0996517bccd2769c11` | VPS (passed) |
| `11-guarded-readonly-operations-report.sh` | `5fbf3402d283b550b3cef21d19d98298682a3a3cc2d22c013bf19b10617678bc` | VPS (stores the approval reference) |
| `20-controlled-operations-install.sh` | `6af5bdec1794c762f3b1fa9590eb9aed8ae49512601ef479cadfd4e4f1c7f245` | VPS |
| `21-cape-vault-backup.sh` (pinned in 20) | `ffec6d2abe6ec5b9251b1698f7fac95720f0189ca7e705256b0b89f93cf05ee9` | VPS |
| `24-cape-vault-monitor.sh` (pinned in 20) | `92ae492d67a628a9282288d2c26dd7e9d26d33fdd543841c7b5c15b361c3fe21` | VPS |
| `25-cape-vault-alert-mail.sh` (pinned in 20) | `a13f85b6eb971ea00b8afe431fcf7e1c2c25c5c3296c17bf54d439ec6f5c7aff` | VPS |
| `31-controlled-capacity-observer.sh` | `e54231cd768a024c11d6f535d6af004523a0350a63f2bc710d54d963566e07eb` | VPS, after the upgrade |
| `32-readonly-c1b-evidence-index.sh` | `694e8f6d6b171b6d5703d422350a7fe00b77a5b06731e7c34412eea8f4d3512d` | VPS |
| `40-offhost-backup-custody.sh` | `5d2be2f020baae1f3d76fa319e7d757ea0e9bd84dc43a56f558d6a89b91902d9` | Workstation only |
| `41-local-recovery-custody.sh` | `038deb70e5106f140970c113c6f83a5230c0b08779d2f41e6b8cedfe99cfbb79` | Workstation only |

### Local test evidence

All of these ran against disposable data only.

**rclone stand-in.** Running a downloaded rclone binary locally was not permitted. The R2 paths were therefore exercised against a stand-in that implements the five rclone subcommands the scripts use on a local directory. Real rclone and R2 behaviour is first proven by the production synthetic check and the workstation `r2-synthetic-verify`, both before any production data is uploaded.

**Backup runner (21).**

- Synthetic write and read-back passed.
- An idempotent retry was accepted and a different-content overwrite was refused.
- The delete probe gave both outcomes: refused when a lock was emulated, permitted when it was not.
- Two backup pairs were uploaded and read back in full.
- An injected receipt-upload failure recorded `upload-pending r2_upload_receipt`, and the retry then succeeded.
- These were refused: a remote object with different content, a locally corrupted ciphertext, a secret key on the host, an unknown configuration key, and a group-readable rclone configuration.
- Retention removed two verified pairs older than 7 days and kept the newest.
- With uploads unapproved, the run reported `ENCRYPTED_PAIR_LOCAL_ONLY_R2_UPLOAD_NOT_APPROVED`.

**Workstation script (40).**

- fetch-verify verified five pairs, and a re-run fetched nothing new.
- A tampered remote pair was quarantined, and a receipt without its ciphertext stopped the run.
- The synthetic round-trip passed with a read-only token. A read/write token produced `PERMITTED_STOP_NOT_READ_ONLY`.
- The restore drill from an R2-fetched pair passed on the PG17 test override:
  - 35 of 35 row counts matched
  - 30 RLS tables
  - deleting an audit row was rejected with SQLSTATE `55000`
  - all objects reconciled
  - the plaintext was destroyed

  The result was `LOCAL_TEST_ONLY_PG17_NOT_ACCEPTANCE_EVIDENCE`.

**Custody helper (41).** Run with a test passphrase wrapper.

- It created the `cEC`/`e` key layout.
- It refused to create a second key.
- It refused recovery media located inside the custody root.
- It wrote the recovery copy as files readable only by their owner and proved the copy imports.
- The generated public key passed script 20's gate.
- The full synthetic round-trip worked with this key.

**Installer (20), sandboxed.**

- `install-backup` created the keyring and reused it on a re-run with the same fingerprint.
- It refused secret-key material.
- The timer setting was `02:00:00 Africa/Johannesburg`.
- `enable-backup-timer` was blocked until a backup and an upload had been recorded.
- The alert key was required, a non-interactive key entry was refused, and invalid sender or recipient values were refused.

**Monitor (24) and alert command (25).**

- Queue, backup-failure, throttling and pressure thresholds triggered as designed.
- A failed delivery exited with code 2 and was resent on the next run.
- The synthetic alert and acknowledgement were recorded with their latency.
- Script 25 behaved correctly against a local stand-in for the provider API:
  - a normal request was accepted
  - after a 503 it retried with the same Idempotency-Key
  - after a 422 it did not retry
  - malformed input and a group-readable key were refused

## Release, C1b and human obligations

These are unchanged from revision 1:

- **C1b.** Accepting Path P needs an independent security reviewer who inspects:
  - the names-only credential observation in script 10
  - the script 32 index
  - the Case 004 evidence

  Path S is prepared only if Path P is rejected.
- **Human checklist.** The minimal device and accessibility checklist:
  1. sign-in/out on physical iOS Safari and Android Chrome
  2. PDF upload up to 4 MiB, and the oversize error
  3. **Accept Submission** with VoiceOver and TalkBack, including UX-2026-12-10-01 behaviour
  4. authenticated download, and denial without a session
  5. keyboard-only use and 200% zoom
- **Activation and rollback.** Script 02 under signed attestations (`CAPE_BACKUP_ACCEPTED` and `CAPE_RESTORE_ACCEPTED` now refer to the R2-verified backup and the workstation PG16 drill), then 04, then 09 only under a separate rollback approval.

## Governance decisions required

| # | Decision | Owner | Blocks |
| --- | --- | --- | --- |
| G-1 | Recovery-key custodian (MTS proposed), passphrase holder, recovery-media holder and location, separation of the three | Responsible office | C2 |
| G-2 | Recovery workstation: identity, disk encryption, holders | MTS | C2 |
| G-3 | VPS scratch policy (`ENCRYPTED_VOLUME_ATTESTED` or `HOST_DISK_RISK_ACCEPTED`) | Infrastructure | C1 |
| G-4 | Nightly 02:00 SAST quiesce of the four Cape units (brief Cape outage) and the manual-backup window | Service owner | C2 |
| G-5 | Retention: 7 days local and 30 days R2; holds and disposal authority | Information Officer or delegated office | C2, F |
| G-6 | RPO (≤ 24 h plus upload lag) and RTO (measured) adoption | Service owner | F |
| G-7 | Alert sender on the verified domain, recipients (on-call primary and deputy), dedicated alerts-only Resend key, route name, escalation | Operations | E |
| G-8 | Neighbour units, probe URLs, PM2 owner observer, stop owner (for script 31 after the upgrade) | Host owner | D |
| G-9 | Time-bound capacity residual-risk acceptance pending the upgrade (above) | Service owner, host owner; independent reviewer | F |
| G-10 | Independent C1b Path P reviewer and signed residual-risk acceptance | Independent reviewer | F |
| G-11 | Written privacy, processing, retention and rights decisions; notice and acknowledgement | Responsible office | F |
| G-12 | Restricted investigation of historic confidential provider IDs | Responsible office | Confidential use (stays disabled) |
| G-13 | Provider windows: Bouncer usage call at activation; Resend message classes | Service owner | F |
| G-14 | Final exposure, rollback authority and real-clergy launch | Named approvers | F |
| G-15 | R2 bucket controls: lifecycle 30/31 days, bucket lock, multipart abort, read-only workstation token, confirmation that the VPS token is bucket-scoped | MTS and responsible office | C2 |
| G-16 | R2 storage location/jurisdiction and Cloudflare as processor for encrypted backups (subprocessor terms, transfer safeguards) | Responsible office | C2 |
| G-17 | Hourly read-only queue probe using the operator credential (`QUEUE_PROBE=YES`) | Service owner | E |

## Stop conditions

Stop and preserve the output on any of the following:

- any `FAIL`, `STOP_*` or `BLOCKED_*` value
- `PERMITTED_STOP_NOT_READ_ONLY`
- a secret key on the VPS
- a recipient mismatch
- an R2 read-back mismatch
- a quarantined pair
- a restore verification failure
- an alert delivery failure
- a capacity abort
- a missing approval

Do not relax a mount, grant, limit, scan gate, credential scope or confidential control to clear a stop.
