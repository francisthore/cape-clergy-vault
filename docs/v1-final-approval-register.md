# V1 final approval register

**Prepared 10 December 2026.** This is the single register of what still has to be decided, signed or run before Cape Clergy Vault V1 can be formally closed. It consolidates:

- the open rows of the [C2 gate matrix](phase-c2-production-acceptance-reconciliation.md) (L01–L16, G01–G05)
- the [C4 governance decisions](phase-c4-final-execution-package.md#governance-decisions-required) (G-1 to G-18)
- the [privacy and operational approval register](privacy-approval-register.md)

Those documents keep their detail. This register decides order and status.

**Formal V1 closure: NO-GO** until every launch blocker in [section 3](#3-launch-blockers) is closed. No new application work, architecture change or script is needed: every remaining step uses infrastructure that is already implemented and verified.

No approval reference, approver name or date is invented here. `<ref>` marks a non-secret reference that the approver or operator supplies (8–80 characters: letters, digits, `.`, `_`, `-`).

## 1. Evidence received since C4 revision 3 (operator-reported, 10 December)

| Area | Result | Effect |
| --- | --- | --- |
| Recovery-key custody | The recovery key was retrieved from the 1Password Document item, imported into an isolated keyring and used to decrypt `synthetic-20261210T210129Z-d3ff46c5`. All checks passed and the temporary exports were removed. The operator selected the existing 1Password Employee vault as the V1 custody arrangement and understands the employer-managed account dependency. | Key recovery is demonstrated. G-1 still needs the responsible office's decision. G-18 needs either permanent custody or the exception in [section 2](#2-custody-exception-review-g-1-and-g-18). |
| Monitoring (batch E) | Dedicated Resend alert key installed. Delivery to support@mambatech.co.za verified. Acknowledgement recorded within 70 seconds. Monitor timer enabled. A scheduled run passed. An automatic operational warning was delivered. | G-7 is closed. The alert part of L15 is evidenced. `CAPE_ALERT_ACCEPTED` can be attested once this record is filed with its references. |

Still to be filed with the evidence: whether the hourly queue probe runs (`QUEUE_PROBE=YES`) and, if so, the service owner's G-17 approval reference.

## 2. Custody exception review (G-1 and G-18)

**Question.** Do G-1 and G-18 permit a documented, time-limited custody exception approved by the appropriate authority?

**Conclusion: yes, conditionally.** It must be a recorded **accepted residual risk**, not a waiver, and it does not make custody independent.

### What each row actually requires

- **G-1 is a decision, not a technical standard.** It asks the responsible office to name the custodian, the passphrase holder, the recovery-copy holder and its location, and how the three are separated. Nothing in G-1 rules out a 1Password Employee vault as the location. The responsible office can decide G-1 by naming the current arrangement, so G-1 itself needs no exception.
- **The arrangement does not yet meet G-1's separation and deputy expectations.** One person currently holds the workstation keyring, the 1Password copy and (presumably) the passphrase. The privacy register's backup row also asks for "custodians/deputy". The G-1 decision must therefore either name a deputy with a break-glass route to the passphrase, or explicitly accept the single-person (key-person) risk. Leaving this unstated would silently waive it.
- **G-18 is an MTS control, introduced in C4 revision 3 on the operator's instruction.** No diocesan or legal source in the repository requires independent custody before backup acceptance specifically. The governing mechanisms are:
  - C2's [C6 review](phase-c2-production-acceptance-reconciliation.md#c6--independent-closure-review-conditions), which records "approved exceptions"
  - G05, under which the responsible service owner records accepted residual risks in the dated GO/NO-GO after the independent reviewer has checked them
  - the [deployment record](v1-production-deployment-record.md), which permits closure when "a permitted residual risk is accepted by the named authority in a signed record"

  These permit a time-limited G-18 exception.

### Conditions for the exception to be valid

| # | Condition | Who | Status |
| --- | --- | --- | --- |
| X1 | **MyChurchIT policy.** The account owner or security administrator of the employer-managed 1Password account confirms in writing that holding a third-party (MTS/diocesan) recovery key in an Employee vault is permitted, and how offboarding or account recovery treats that vault. If policy prohibits it, the exception is unavailable. The existing `41 export-recovery-copy` route to MTS-held encrypted media then applies, with no development needed. | MyChurchIT account owner | Open |
| X2 | **Diocesan requirements.** The responsible office decides G-1 naming this arrangement, with Information Officer concurrence, because the key gives access to backups of personal information. This decision is separate from G-16 (R2 jurisdiction), which it does not cover. | Responsible office; Information Officer | Open |
| X3 | **Passphrase separation.** The passphrase is held outside the 1Password account, as attested at confirmation, and its location is recorded under G-1. | MTS key custodian | Attested |
| X4 | **Deputy or key-person risk.** A deputy and break-glass route are named, or the single-person risk is accepted in the same signed record. | Responsible office | Open |
| X5 | **Time limit.** Proposed: expiry **10 March 2027 (90 days)**, or earlier on any trigger: a change to the operator's employment or 1Password account, a key renewal or rotation, a failed custody check, or permanent custody being completed. | Responsible office | Proposed |
| X6 | **Re-verification.** `41 confirm-1password-document` (isolated decryption) is repeated at expiry, on any trigger, and when permanent custody is set up. | MTS key custodian | Recurring |
| X7 | **Wording.** The record states "interim custody in an employer-managed account". It must never state or imply independent MTS custody. | All | Mandatory |
| X8 | **Signatures.** The risk owner is the MTS key custodian. It is accepted by the responsible office (G-1 owner) and recorded by the service owner in the G05 GO/NO-GO after the independent reviewer has checked it. | As stated | Open |

**What does not change:**

- The secret key never exists on the VPS.
- The backups stay encrypted to the custodian's public key only.
- Key recovery must stay demonstrable.
- Permanent independent MTS custody remains an outstanding requirement until it is completed or the exception expires. If it expires without renewal, `CAPE_BACKUP_ACCEPTED` no longer holds.

With X1–X8 satisfied, `CAPE_BACKUP_ACCEPTED=YES` may be attested by citing the exception record.

## 3. Launch blockers

Each blocker must be closed by evidence or a signed decision before the final GO. The **Before** column gives the command step (section 6) that the blocker gates.

| ID | Blocker | Gate | Owner | Closed by | Before |
| --- | --- | --- | --- | --- | --- |
| B-01 | R2 storage location and jurisdiction, and Cloudflare as processor for encrypted backups (subprocessor terms, cross-border transfer safeguards) | G-16, G01 | Responsible office; Information Officer | Signed decision | Step 1 (first upload) |
| B-02 | Retention: 7 days local, 30 days R2; hold and disposal authority | G-5 | Information Officer or delegated office | Signed decision | Step 1 |
| B-03 | R2 minimum controls: VPS token confirmed bucket-scoped; workstation token read-only (`40 r2-synthetic-verify` result `REFUSED_READ_ONLY_CONFIRMED` on record) | G-15 (part) | MTS | Recorded confirmation | Step 1 |
| B-04 | Custody: G-1 decision plus the G-18 exception (X1–X8) or permanent custody | G-1, G-18 | Responsible office; MTS custodian | Signed decision | Step 4 (`CAPE_BACKUP_ACCEPTED`) |
| B-05 | Recovery workstation identity, holders and disk encryption. On WSL this means BitLocker or equivalent on the Windows volume holding the WSL disk. | G-2 | MTS | Attestation | Step 2 (`CAPE_RESTORE_SCRATCH_ENCRYPTED=YES`) |
| B-06 | Quiesce windows: a brief manual-backup outage of the four Cape units, and the nightly 02:00 SAST quiesce | G-4 | Service owner | Approval reference | Steps 1 and 3 |
| B-07 | First quiesced encrypted production backup, verified in R2, and an isolated PG16 restore drill with measured timings | L14, G03 | MTS DBA / backup custodian | Steps 1–2 results | Step 3 |
| B-08 | RPO/RTO adoption from the measured drill | G-6 | Service owner | Signed decision | Step 4 |
| B-09 | Independent C1b Path P review and signed residual-risk acceptance | G-10, L16 | Independent security reviewer | Signed review | Step 4 (`CAPE_C1B_ACCEPTED`) |
| B-10 | Time-bound capacity residual-risk acceptance (512/640 MiB until the VPS upgrade), with the passive observation | G-9, L16 | Service owner, host owner; independent reviewer | Signed acceptance and 24–48 h of monitor results with no slice OOM or PIDs criticals | Step 4 (`CAPE_CAPACITY_ACCEPTED`) |
| B-11 | Human device and accessibility checklist (C4 five items; C2 C5), including disposition of UX-2026-12-10-01 | L13, G04 | QA/accessibility lead; designated users | Signed checklist | Step 4 (`CAPE_HUMAN_ACCEPTED`) |
| B-12 | Provider window: Bouncer usage call at activation and in script 04; Bouncer tier confirmed; Resend message classes used in the smoke test | G-13, L08, L11 | Service owner | Approval reference | Steps 4–5 (`CAPE_PROVIDER_USAGE_APPROVED`) |
| B-13 | Written privacy, processing, retention and rights decisions; notice and acknowledgement | G-11, G01 | Responsible office | Signed decisions | Final GO (real-clergy launch) |
| B-14 | Named on-call primary and deputy, support contact and incident lead | G03, G01 | Operations; responsible office | Recorded names and handover | Final GO |
| B-15 | OPS-2026-12-10-01 cause and impact disposition. The fix itself can be deferred (D-08). | L15 | MTS on-call / incident lead | Disposition record | Final GO |
| B-16 | Production smoke test after activation (step 5), covering the bounded L01–L03, L06, L09 and L11 checks | L01–L03, L06, L09, L11 | MTS QA / email operator | Step 5 results | Final GO |
| B-17 | Independent closure review and dated, signed GO/NO-GO: exposure scope, rollback operator and window, residual risks (including the custody exception and D-items), and safe references for L04/L05 and the Batch B approval reference | G05, G-14, C6 | Service owner; independent reviewer; named approvers | Signed record | Last |

`CAPE_DEPLOY_APPROVED` (operator-confirmed general approval) and `CAPE_PREDEPLOY_PASS` (Batch A, re-run in step 4) are already supported. `CAPE_ALERT_ACCEPTED` is supported by section 1. `CAPE_RESTORE_ACCEPTED` follows from B-07.

## 4. Deferred items (permitted after launch, with a recorded residual risk)

| ID | Item | Why it can wait | Deadline or trigger |
| --- | --- | --- | --- |
| D-01 | Permanent independent MTS custody | Covered by the time-limited exception in section 2 | Exception expiry (proposed 10 March 2027) |
| D-02 | R2 lifecycle rule (delete after 31 days on `cape-vault/v1/`; abort incomplete multipart uploads after 1 day) | Nothing is deleted automatically before day 30 | **Hard deadline:** 30 days after the first upload |
| D-03 | R2 bucket lock (30 days) | The tooling never deletes, and copies stay intact unless the VPS token is misused | Recommended within 30 days. Until then, a compromised host could delete recent copies: accept in B-17. |
| D-04 | Controlled capacity load exercise (script 31) | G-9 time-bound acceptance | After the planned VPS upgrade |
| D-05 | Host reboot rehearsal (part of L12) | The nightly quiesce gives recurring four-unit stop/start evidence | At the VPS upgrade |
| D-06 | Confidential processing (L07, G-12) | Stays disabled and fails closed | Before any confidential offering |
| D-07 | UX-2026-12-10-01 fix | Deferred unless B-11 finds it blocks an accessible decision, in which case it becomes a blocker | Maintenance register |
| D-08 | OPS-2026-12-10-01 fix | Recovered; alerts now detect three consecutive failures | Maintenance register |
| D-09 | Monitor alert noise during a backup quiesce. If a 5-minute monitor tick falls inside the quiesce, the stopped units raise one CRITICAL alert followed by RECOVERED. | Correct behaviour and short | Small monitor change later, if it recurs nightly |
| D-10 | Synthetic disclosure containment tabletop (part of L15) | The incident lead is named in B-14 | Within 30 days of GO |
| D-11 | Resend bounce handling and the remaining deliverability classes (part of L11) | Core classes are covered in step 5 | Within 30 days |
| D-12 | Bouncer quota exhaustion behaviour (part of L08) | Mock-tested; never consume quota to prove it | Only with a provider-approved facility |
| — | Chat migration, Google OAuth, Phase 3F | Out of scope for V1 | — |

## 5. Closed or evidenced

- Batch A (predeployment, namespaces, credential isolation, archive) and Batch B (PG16, 41 migrations, 30 RLS tables, empty queues, zero storage findings). This evidences L10, and the restore drill reconfirms it.
- C1 backup installation and the R2 synthetic check (`synthetic-20261210T210129Z-d3ff46c5`).
- Interim custody verification (section 1).
- Batch E monitoring and alerting (G-7). G-17 is closed once its reference is filed.
- G-3 VPS scratch policy, recorded in `/etc/cape-vault/backup/backup.conf` at C1. Confirm the value in step 1a.

## 6. Execution commands

Place each run's output in the restricted acceptance record. Stop on any condition in the [C4 stop list](phase-c4-final-execution-package.md#stop-conditions). Do not relax a control to clear a stop.

### Step 0: transfer and digest check (workstation, then VPS)

```sh
cd ~/mts/cape-clergy-vault
sha256sum -c - <<'EOF'
c9f5e02ddf78a2f2854f00d65beab7eaa522c3e09812e26e689fcb76008d41cc  .local/production-verification/final/01-readonly-predeployment.sh
45aca5eb1571d5111a5ada9fc7e1675ca7757a8211bb95de46be00839bebd689  .local/production-verification/final/02-controlled-release-activation.sh
9796f8294bf317d0c328bda92ce090333157667d4feccc669eea134837a63bd3  .local/production-verification/final/04-readonly-postdeployment-acceptance.sh
7c54b518c8e30b3c5d0dede7af9f2e05c6ff6039864f1be6dba63e57f6d701fa  .local/production-verification/final/06-readonly-worker-monitoring.sh
12ac010ad0154f6f55124a7a321ee3538789d2cb9244b6bc7756180ca85f4d19  .local/production-verification/final/09-controlled-rollback.sh
5fbf3402d283b550b3cef21d19d98298682a3a3cc2d22c013bf19b10617678bc  .local/production-verification/final/11-guarded-readonly-operations-report.sh
6af5bdec1794c762f3b1fa9590eb9aed8ae49512601ef479cadfd4e4f1c7f245  .local/production-verification/final/20-controlled-operations-install.sh
ffec6d2abe6ec5b9251b1698f7fac95720f0189ca7e705256b0b89f93cf05ee9  .local/production-verification/final/21-cape-vault-backup.sh
5d2be2f020baae1f3d76fa319e7d757ea0e9bd84dc43a56f558d6a89b91902d9  .local/production-verification/final/40-offhost-backup-custody.sh
e7669c4c908891aa2ce30bff3755a4375748384de7c821e66a06b0706a21c4fd  .local/production-verification/final/41-local-recovery-custody.sh
EOF
scp -i ~/.ssh/id_ed25519 .local/production-verification/final/{01-readonly-predeployment,02-controlled-release-activation,04-readonly-postdeployment-acceptance,06-readonly-worker-monitoring,09-controlled-rollback,11-guarded-readonly-operations-report,20-controlled-operations-install,21-cape-vault-backup}.sh ~/.local/share/cape-vault-custody/cape-vault-backup-recovery.pub.asc deploy@vm400masc.kbsktrading.net:~/
```

On the VPS (`deploy@vm400masc`):

```sh
cd ~ && sha256sum -c - <<'EOF'
c9f5e02ddf78a2f2854f00d65beab7eaa522c3e09812e26e689fcb76008d41cc  01-readonly-predeployment.sh
45aca5eb1571d5111a5ada9fc7e1675ca7757a8211bb95de46be00839bebd689  02-controlled-release-activation.sh
9796f8294bf317d0c328bda92ce090333157667d4feccc669eea134837a63bd3  04-readonly-postdeployment-acceptance.sh
7c54b518c8e30b3c5d0dede7af9f2e05c6ff6039864f1be6dba63e57f6d701fa  06-readonly-worker-monitoring.sh
12ac010ad0154f6f55124a7a321ee3538789d2cb9244b6bc7756180ca85f4d19  09-controlled-rollback.sh
5fbf3402d283b550b3cef21d19d98298682a3a3cc2d22c013bf19b10617678bc  11-guarded-readonly-operations-report.sh
6af5bdec1794c762f3b1fa9590eb9aed8ae49512601ef479cadfd4e4f1c7f245  20-controlled-operations-install.sh
ffec6d2abe6ec5b9251b1698f7fac95720f0189ca7e705256b0b89f93cf05ee9  21-cape-vault-backup.sh
aea1ca57a960a29b6bcfa4ed5bb571949cf243323d6c1c80c28b447c71d90313  cape-vault-backup-recovery.pub.asc
5eb1351294c7538bd21823e27f4df7073540cba90ee3d5446c336922a2db2d4e  cape-vault-v1-HuhIjVVN.tar.gz
EOF
```

### Step 1: first encrypted production backup (VPS)

Gated by B-01, B-02, B-03 and B-06. The four Cape units stop briefly; shared PostgreSQL and neighbouring services keep running. A monitor CRITICAL/RECOVERED pair during the quiesce is expected (D-09).

**1a. Record the upload approval.** This re-runs the C1 installation with the same key, scratch policy and retention values, read from the existing config.

```sh
export CAPE_BACKUP_RECIPIENT_FPR=$(sudo sed -n 's/^RECIPIENT_FINGERPRINT=//p' /etc/cape-vault/backup/backup.conf)
export CAPE_BACKUP_SCRATCH_POLICY=$(sudo sed -n 's/^SCRATCH_POLICY=//p' /etc/cape-vault/backup/backup.conf)
export CAPE_LOCAL_RETENTION_DAYS=$(sudo sed -n 's/^LOCAL_RETENTION_DAYS=//p' /etc/cape-vault/backup/backup.conf)
export CAPE_BACKUP_PUBKEY_FILE=$HOME/cape-vault-backup-recovery.pub.asc
export CAPE_BACKUP_INSTALL_APPROVAL_REF='<ref>'   # backup-installation approval
export CAPE_R2_UPLOAD_APPROVAL_REF='<ref>'        # B-01/B-02/B-03 upload approval
printf '%s %s %s\n' "$CAPE_BACKUP_RECIPIENT_FPR" "$CAPE_BACKUP_SCRATCH_POLICY" "$CAPE_LOCAL_RETENTION_DAYS"
sudo --preserve-env=CAPE_BACKUP_RECIPIENT_FPR,CAPE_BACKUP_SCRATCH_POLICY,CAPE_LOCAL_RETENTION_DAYS,CAPE_BACKUP_PUBKEY_FILE,CAPE_BACKUP_INSTALL_APPROVAL_REF,CAPE_R2_UPLOAD_APPROVAL_REF \
  bash "$HOME/20-controlled-operations-install.sh" install-backup "$HOME/21-cape-vault-backup.sh"
```

Check before continuing:

- The printed fingerprint equals `41 status` on the workstation.
- The output shows `recipient_keyring|REUSED_SAME_FINGERPRINT`, `r2_upload_approval|RECORDED` and `result|BACKUP_INSTALLED_TIMER_DISABLED`.

**1b. Run the manual backup.**

```sh
export CAPE_BACKUP_APPROVAL_REF='<ref>'           # G-4 manual-backup window
export CAPE_BACKUP_QUIESCE_APPROVED=YES
sudo --preserve-env=CAPE_BACKUP_APPROVAL_REF,CAPE_BACKUP_QUIESCE_APPROVED \
  /usr/local/sbin/cape-vault-backup --approved-manual | tee "$HOME/c5-backup-$(date -u +%Y%m%dT%H%M%SZ).txt"
```

Expect `FINAL_BACKUP|result|ENCRYPTED_PAIR_CREATED_AND_R2_VERIFIED`, and record the `FINAL_BACKUP|backup_id|…` value. If the pair was created but the upload failed, retry with `sudo /usr/local/sbin/cape-vault-backup --upload-pending` and stop if that also fails.

### Step 2: independent PostgreSQL 16 restore drill (workstation)

Gated by B-05. Runs entirely on the recovery workstation with the read-only token, never connected to production.

```sh
cd ~/mts/cape-clergy-vault/.local/production-verification/final
export CAPE_OFFHOST_STORE=~/.local/share/cape-vault-custody/store
export CAPE_GNUPGHOME=~/.local/share/cape-vault-custody/gnupg
export CAPE_R2_RCLONE_CONFIG=~/.local/share/cape-vault-custody/rclone-ro.conf
bash 40-offhost-backup-custody.sh fetch-verify

export CAPE_RESTORE_APPROVAL_REF='<ref>'          # restore-drill approval
export CAPE_RESTORE_BACKUP_ID='<backup_id from step 1b>'
export CAPE_KEY_SOURCE=PRIMARY_CUSTODIAN
export CAPE_RESTORE_SCRATCH=~/.local/share/cape-vault-custody/scratch
export CAPE_RESTORE_SCRATCH_ENCRYPTED=YES         # only after the B-05 attestation
export CAPE_PG16_BIN=/usr/lib/postgresql/16/bin
bash 40-offhost-backup-custody.sh restore-drill | tee "$CAPE_OFFHOST_STORE/drills/restore-drill-$(date -u +%Y%m%dT%H%M%SZ).txt"
```

Expect:

- `OFFHOST|result|R2_CIPHERTEXT_FETCHED_AND_VERIFIED`, with no quarantined pairs
- `OFFHOST|result|ISOLATED_PG16_RESTORE_VERIFIED`, with `verification_failures|NONE` and `plaintext_workspace|DESTROYED`

Record `measured_rto_drill_seconds` and `rpo_worst_case_hours_at_schedule` for G-6. Pinentry asks for the recovery passphrase.

### Step 3: nightly backup timer (VPS)

Gated by B-02, B-06 and B-07.

```sh
export CAPE_BACKUP_TIMER_APPROVAL_REF='<ref>'     # G-4 nightly quiesce approval
export CAPE_BACKUP_OFFHOST_VERIFIED_REF='<ref>'   # reference of the step 2 drill record
sudo --preserve-env=CAPE_BACKUP_TIMER_APPROVAL_REF,CAPE_BACKUP_OFFHOST_VERIFIED_REF \
  bash "$HOME/20-controlled-operations-install.sh" enable-backup-timer
systemctl list-timers cape-vault-backup.timer --no-pager
```

Expect `FINAL_INSTALL|result|BACKUP_SCHEDULED`, with the next run at 02:00 Africa/Johannesburg.

After the first night:

```sh
sudo journalctl -u cape-vault-backup.service --since yesterday --no-pager | grep -E 'FINAL_BACKUP\|(result|backup_id)\|'
```

Then run `40 fetch-verify` on the workstation, which should report 0 quarantined pairs.

### Step 4: corrected release activation (VPS, approved window)

Activates the provider-aware candidate `5eb13512…`. Schedule the window well away from 02:00 so that it does not overlap the nightly backup. Set each attestation to `YES` only when its register row is signed:

| Attestation | Register rows |
| --- | --- |
| `CAPE_BACKUP_ACCEPTED` | B-04, B-07 |
| `CAPE_RESTORE_ACCEPTED` | B-07, B-08 |
| `CAPE_C1B_ACCEPTED` | B-09 |
| `CAPE_CAPACITY_ACCEPTED` | B-10 |
| `CAPE_ALERT_ACCEPTED` | section 1 |
| `CAPE_HUMAN_ACCEPTED` | B-11 |
| `CAPE_PROVIDER_USAGE_APPROVED` | B-12 |
| `CAPE_DEPLOY_APPROVED` | General approval |
| `CAPE_PREDEPLOY_PASS` | 4a below |

```sh
# 4a. Fresh predeployment check (read-only) and a rollback-point backup at the start of the window
sudo bash "$HOME/01-readonly-predeployment.sh" "$HOME/cape-vault-v1-HuhIjVVN.tar.gz"
export CAPE_BACKUP_APPROVAL_REF='<ref>' CAPE_BACKUP_QUIESCE_APPROVED=YES
sudo --preserve-env=CAPE_BACKUP_APPROVAL_REF,CAPE_BACKUP_QUIESCE_APPROVED /usr/local/sbin/cape-vault-backup --approved-manual

# 4b. Activation
export CAPE_WINDOW_APPROVAL_REF='<ref>'
export CAPE_DEPLOY_APPROVED=YES CAPE_PREDEPLOY_PASS=YES CAPE_BACKUP_ACCEPTED=YES CAPE_RESTORE_ACCEPTED=YES \
  CAPE_C1B_ACCEPTED=YES CAPE_CAPACITY_ACCEPTED=YES CAPE_ALERT_ACCEPTED=YES CAPE_HUMAN_ACCEPTED=YES \
  CAPE_PROVIDER_USAGE_APPROVED=YES
sudo --preserve-env=CAPE_WINDOW_APPROVAL_REF,CAPE_DEPLOY_APPROVED,CAPE_PREDEPLOY_PASS,CAPE_BACKUP_ACCEPTED,CAPE_RESTORE_ACCEPTED,CAPE_C1B_ACCEPTED,CAPE_CAPACITY_ACCEPTED,CAPE_ALERT_ACCEPTED,CAPE_HUMAN_ACCEPTED,CAPE_PROVIDER_USAGE_APPROVED \
  bash "$HOME/02-controlled-release-activation.sh" "$HOME/cape-vault-v1-HuhIjVVN.tar.gz"
```

Expect `FINAL_ACTIVATE|result|POSTDEPLOYMENT_CHECK_REQUIRED`, then go straight to step 5.

**Rollback.** Only under a separate approval, after data and lease reconciliation:

```sh
export CAPE_ROLLBACK_APPROVAL_REF='<ref>' CAPE_ROLLBACK_APPROVED=YES CAPE_ROLLBACK_DATA_COMPATIBLE=YES CAPE_AMBIGUOUS_JOBS_RECONCILED=YES
sudo --preserve-env=CAPE_ROLLBACK_APPROVAL_REF,CAPE_ROLLBACK_APPROVED,CAPE_ROLLBACK_DATA_COMPATIBLE,CAPE_AMBIGUOUS_JOBS_RECONCILED \
  bash "$HOME/09-controlled-rollback.sh"
```

### Step 5: final production smoke test

**5a. Host checks (VPS, read-only; one Bouncer usage GET under B-12).**

```sh
export CAPE_APPROVED_ORIGIN=$(sudo sed -n 's/^BETTER_AUTH_URL=//p' /etc/cape-vault/web.environment); echo "$CAPE_APPROVED_ORIGIN"
sudo --preserve-env=CAPE_APPROVED_ORIGIN bash "$HOME/04-readonly-postdeployment-acceptance.sh"
sudo bash "$HOME/06-readonly-worker-monitoring.sh"
export CAPE_OPERATOR_REPORT_APPROVAL_REF='<ref>'
sudo --preserve-env=CAPE_OPERATOR_REPORT_APPROVAL_REF bash "$HOME/11-guarded-readonly-operations-report.sh"
sudo systemctl start cape-vault-monitor.service && sudo journalctl -u cape-vault-monitor.service -n 40 --no-pager
```

The echoed origin must be the approved public `https://` origin; if it is not, set `CAPE_APPROVED_ORIGIN` by hand. Expect:

- script 04: `FINAL_POST|result|PASS_READ_ONLY`
- script 06: `FINAL_OPS|result|DIAGNOSTIC_COMPLETE` with no failures
- script 11: values matching Batch B (41 migrations, 30 RLS tables, no exhausted or expired work, zero storage findings, zero active confidential decisions)
- the monitor: no CRITICAL

**5b. Browser checks (disposable accounts and synthetic non-confidential PDFs only, in the B-12 window).**

1. Register a disposable account and verify it from the approved mailbox; check the link origin and expiry (L01).
2. Approve one disposable clergy account and reject another; confirm the correct minimal emails (L02).
3. Password reset: the old password fails and the reset link cannot be reused (L03).
4. Upload a PDF of exactly 4 MiB (accepted) and one of 4 MiB + 1 byte (rejected). The accepted PDF passes scanning (L06).
5. Reviewer path on a disposable submission: assign, review, accept. The author sees only the safe feedback (L05 negative controls).
6. Authenticated download of the accepted resource. Then confirm the download is denied after sign-out, to an unrelated account and to an unassigned reviewer, and that the private response is not cached after sign-out (L09).
7. Received headers of one message from each class: SPF/DKIM/DMARC aligned, correct links (L11).
8. A monitor run after the checks shows no CRITICAL.

Record tester, time, browser and result for each item, then hand everything to B-17.
