# Phase C2 — V1 production acceptance evidence reconciliation

**10 December 2026, Africa/Johannesburg.** Documentation and local evidence review only. **GO to Phase C3 read-only verification and planning; NO-GO for formal V1 production closure, unrestricted confidential processing, or a new release.** The live application remains `/srv/cape-vault/releases/v1-5edb508e-b3353bb1`; the guarded invitation operator remains `/srv/cape-vault/releases/v1-64075efd-invite`. Both internal manifests passed SHA-256 according to the operator, and all four services were active. Retain both releases and exclude both from retention cleanup. No production access, mutation, restart, release switch, migration, provider call, commit or push was made for C2.

## Executive decision and evidence boundary

The production operator confirms **Revd Chesnay and Michel approved the deployment**. This is an **OPERATOR-CONFIRMED general diocesan deployment approval**. No written signature, approval date, meeting minutes, exact scope or restricted evidence reference was supplied. Do not describe general diocesan approval as absent. MTS is responsible for technical, security, infrastructure and operational acceptance.

The requirement for a **written** ownership/processing decision is explicit in [privacy approval register, V1 launch record](privacy-approval-register.md#v1-launch-decision-record--23-november-2026) and [diocesan approval pack](diocese-pilot-approval-pack.md); the requirement for a **signed, specifically scoped** confidential Bouncer decision is explicit in the same register. The [launch matrix go-live record](v1-launch-acceptance.md#go-live-record) separately requires a dated owner exposure/rollback decision and signed working copy. The operator's general confirmation does not attest to those specific instruments or to technical checks. It is reasonable to seek the existing restricted records first, then request only genuinely missing decisions.

The production reviewer journey was reported by the operator on 10 December in the [deployment record](v1-production-deployment-record.md). It covers invitation delivery, mailbox-bound acceptance, authentication, assignment, theological review, submission acceptance and relevant notifications. The first invitation failed on an omitted Unix socket bind; the corrected invocation succeeded. This is an operational observation, not a sanitized host/DB/provider evidence bundle. It does not prove all target acceptance rows. The 23 November local tests, 25–26 November host probes and 10 December production report have different environments and must not be merged into one pass.

**Classification rule.** VERIFIED means evidence directly supports the named requirement in its required environment and release. OPERATOR-CONFIRMED records an operator observation whose primary evidence is not held here. PARTIALLY VERIFIED means some clauses are supported. EVIDENCE MISSING means no usable result was found. REQUIRES PRODUCTION VERIFICATION, REQUIRES HUMAN ACCEPTANCE and REQUIRES GOVERNANCE APPROVAL identify the dominant outstanding gate. NOT APPLICABLE needs an approved scope decision, not an assumption. No production gate in the matrix below is marked VERIFIED solely from local or disposable tests.

## Evidence sources and applicability keys

| Key | Source, date, environment and release | What it establishes / boundary |
| --- | --- | --- |
| **P** | [Production deployment record](v1-production-deployment-record.md), operator report 10 Dec 2026, `vm400masc`, application `5edb508`, invitation operator `64075ef`. | Four units active, two manifests reported passing, invitation and review journey. No retained raw host output, archive digest or sanitized transaction references inspected here. |
| **L** | [V1 launch acceptance](v1-launch-acceptance.md), 23 Nov 2026, guarded local/disposable PG18 and captured/mocked providers; ignored `.local/phase4-recovery-result.json` (mtime 23 Nov, status passed), `.local/phase4-validation/` (6 Nov), `.local/phase431-results-4mb_kbxo/` (17 Nov), and private archive `cape-vault-v1-uOnNLlQO.tar.gz` with adjacent checksum (23 Nov), SHA-256 `cb16df1087ab57a11dfee4dffeb3115aec6740d5632558cf8717eb8d568d29ad`. Earlier candidate; exact source commit of this archive is not established here, and it is **not** either installed release. | Local behavior, recovery, browser and security regressions. The archived test result and release checksum are not evidence of a production backup or of `5edb508` build provenance. Raw captures, PDFs and secrets were not opened or reproduced. |
| **H** | [Phase 5A evidence register](phase-5a-evidence-register.md), [C1 Case 004 record](phase-5a-c1-host-verification.md#case-004-record-and-c1-closure-review--26-november-2026--split-approved-c1b-open) and [review sheet](phase-5a-review-decision-sheet.md), 25–26 Nov 2026, earlier synthetic Ubuntu/systemd host probe revisions. Case evidence retained on host at `/root/cape-c1-004/evidence/`, not available locally. | C1a effective source mask/read-only boundary and worker runtime exceptions operator-reported; C1b sibling-credential attribution and independent acceptance open. Earlier N/G results need revision carry-forward decision. Not real production-unit acceptance. |
| **D** | [Deployment runbook](v1-deployment-runbook.md), [production readiness](v1-production-readiness.md), [backup](backup-recovery.md), [monitoring](operations-monitoring.md), [browser](browser-acceptance.md), [human checklist](manual-accessibility-acceptance.md), [email](email-deliverability-acceptance.md), [Bouncer](bouncer-scanning.md), [privacy register](privacy-approval-register.md), and [support register](v1-support-and-feedback.md), latest additions 10 Dec 2026. | Requirements and procedures, not execution records. |
| **G** | Git history: `389a355` C1 documentation; `64075ef` invitation operator; `5edb508` active release source; `c879b22` production migration transaction fix; `51963ee` Phase 5A register; `467b7ac` C1 paths; `6f07d3a` preparation; `de31328` remediation. | Source provenance and chronology. Host archive digest, source-to-binary reproducibility and exact deployed effective configuration remain unverified. |

The source inventory includes repository documentation, relevant commits, ignored local result summaries and archive checksum metadata. No locally available production backup, provider receipt, inbox header, physical-device result, signed governance instrument or Case 004 source evidence bundle was found. The ignored local PostgreSQL cluster and private object/email capture files were left untouched. The [historical confidential investigation](pilot-security-maintenance.md) records two currently confidential PDFs with provider IDs in the guarded local inventory; it does not prove their real-world classification or lawful transfer. Preserve those records and seek the responsible-office determination under restricted custody.

## Canonical launch matrix — every target acceptance row

The requirement text below is the **exact target/provider acceptance text** in the [16-row canonical workflow matrix](v1-launch-acceptance.md#workflow-matrix). Every row applies to a live V1 production deployment unless its conditional scope is explicitly decided. Evidence keys above give source, date, environment and commit/release. “P” is operator report, not independent verification. Each action should retain date/time, target, release/migration identifiers, safe evidence reference, result and named reviewer.

| ID / area | Exact acceptance requirement | Existing evidence and location | Production applicability; outstanding action and responsible party | Classification |
| --- | --- | --- | --- | --- |
| L01 Registration and verification | Send to an approved synthetic mailbox, verify origin and expiry, record inbox and session state. | L: captured local verification/browser journey; P: mailbox acceptance concerns reviewer invitation, not this class. | Applies. Reconcile any existing production synthetic-mail record or run one bounded approved journey. MTS email/QA operator. | REQUIRES PRODUCTION VERIFICATION |
| L02 Clergy approval and rejection | Walk both paths with separate test identities, verify correct minimal mail and recipient. | L: both paths and failed delivery; P: no distinct production rejection evidence. | Applies. Reconcile safe approval/rejection and recipient records; otherwise bounded synthetic paths. MTS QA and independent approver. | REQUIRES PRODUCTION VERIFICATION |
| L03 Password reset | Deliver one bounded reset to the approved mailbox, verify old sign-in fails and link contents stay out of logs. | L: captured reset, session invalidation and reuse denial; no production class evidence. | Applies. One approved synthetic reset and safe log review. MTS QA/email operator. | REQUIRES PRODUCTION VERIFICATION |
| L04 Reviewer invitations | Capture expiry, correct mailbox and authenticated acceptance with synthetic recipients. | L: issuer/ID/proof tests; P: real invitation delivered and accepted after socket correction. No safe expiry/audit/issuer references held. | Applies. Reconcile existing production event and independent issuer authorization; do not resend just to prove a receipt. MTS access manager/QA. | PARTIALLY VERIFIED |
| L05 Assignments and decisions | Walk coordinator, author, assigned and unassigned reviewer accounts. Confirm review decision and notification histories agree. | L: exact-revision and denial tests; P: assignment, review and acceptance worked, but no separate unassigned/coordinator or sanitized history comparison held. | Applies. Retrieve safe existing audit references; use disposable negative controls only if absent. MTS reviewer operations/DBA. | PARTIALLY VERIFIED |
| L06 Ordinary PDF | Through Nginx, upload exactly 4 MiB and reject one byte more. Submit a synthetic accepted resource and retrieve its eligible repository PDF. | L: boundary/storage/browser tests; P: resource workflow reported, no exact-size or Nginx result. | Applies. Controlled synthetic 4 MiB/4 MiB+1 and repository access evidence. MTS QA/host operator. | REQUIRES PRODUCTION VERIFICATION |
| L07 Confidential PDF | In the authorised window, upload a newly created synthetic confidential PDF and verify its decision reference, receipt, reported and local hashes and byte sizes. | L: synthetic decision and mocked Bouncer; P: no scoped confidential approval or receipt. | Conditional on confidential offering. Preserve fail-closed behavior until signed specific decision, active DB reference and bounded provider window; then test. Diocese responsible office for decision; MTS provider/QA for test. | REQUIRES GOVERNANCE APPROVAL |
| L08 Failure, quota and withdrawal | Confirm real free-tier limits with the provider. Use a mock for exhaustion or a provider-approved test facility. Never consume the account quota to demonstrate a boundary. | L: mock exhaustion/withdrawal; no provider account/contract evidence. | Applies to Bouncer use. Verify provider tier and retained approved test method; do not spend quota to force exhaustion. MTS provider owner and Diocese for window. | REQUIRES PRODUCTION VERIFICATION |
| L09 Private access and publication | Check search counts, metadata, download URL, private response headers and live reviewer revocation with separate browsers. | L: RLS/stream/browser tests; P: successful assigned access, no separate-browser negative controls. | Applies. Bounded disposable account checks, avoiding confidential real documents. MTS security/QA. | REQUIRES PRODUCTION VERIFICATION |
| L10 Audit and migration integrity | Compare real PG16 ledger, restricted inventory and audit sequence. Preserve historic provider IDs and investigate separately. | L: 41 migration files through 0040, local PG18/RLS tests; H: prior host PostgreSQL 16 inventory only; P: no current ledger/audit output. | Applies. Read-only current target/ledger/RLS/grant audit, object inventory and restricted historic-ID decision. MTS DBA/security and responsible office for classification. | REQUIRES PRODUCTION VERIFICATION |
| L11 Resend | Verify SPF/DKIM/DMARC and sender alignment, actual received headers and links, provider receipt, delays and bounce handling. | L: captures; P: invitation and related inbox messages arrived, domain earlier owner-reported verified; no full headers, receipt or bounce records. | Applies. Reconcile actual mail and provider account evidence; cover missing classes in one bounded window. MTS email/domain owner. | PARTIALLY VERIFIED |
| L12 Restart and recovery | Terminate each of the four isolated units during controlled work, confirm drain or lease recovery, no extra provider POST/delivery, and neighbour stability. Repeat authorised host reboot. | L: supervisor/lease tests; H: synthetic N8/N8b; P: live services active and intermittent reviewer worker recovery. | Applies. Controlled four-unit exercise and separately approved reboot; no action in C2. MTS host/worker operator. | REQUIRES PRODUCTION VERIFICATION |
| L13 Browser security and accessibility | Test HTTPS cookies, mobile Safari and Android, actual assistive technology, keyboard flow, client cache after sign-out and shared-device access. Obtain human sign-off. | L: Chromium emulated viewports and axe; P: one reviewer journey, device/browser unspecified; D: all human rows pending. | Applies. Finite human checklist below. MTS QA/accessibility lead and designated users. | REQUIRES HUMAN ACCEPTANCE |
| L14 Backup and isolated restore | Back up a quiesced target, verify off-host custody, restore into an isolated PG16 installation, demonstrate key recovery and measure RPO/RTO. Reconcile restored approval references against current decisions before any scanner start. | L: 23 Nov PG18 paired encrypted recovery passed; no production backup, off-host transfer, PG16 restore or key custody record found. | Applies. Reconcile any existing paired production evidence first; else controlled quiesced backup and isolated restore. MTS DBA/backup custodian. | REQUIRES PRODUCTION VERIFICATION |
| L15 Monitoring and incidents | Trigger safe stale-worker/queue and backup-age alerts, record actual receipt/acknowledgement, contain a synthetic disclosure and rehearse controlled restart. | L: proposed thresholds/supervisor tests; P: two failed reviewer cycles recovered, no alert/ack evidence. OPS-2026-12-10-01 remains open. | Applies. Inspect current monitoring and worker failure evidence; then bounded alert/incident exercise. MTS on-call/incident lead. | REQUIRES PRODUCTION VERIFICATION |
| L16 Host capacity and isolation | Complete G0–G3 and the deferred real-unit tests. Record all four units and simultaneous child loads, swap, latencies and rollback evidence. | H: partial Case 004 C1a, earlier G/N results; C1b and most gates open; P: four units active, no measured load/real-unit report held. | Applies. Recover source host record and independent review, then minimum missing probe/real-unit and capacity checks. MTS host owner/security reviewer. | REQUIRES PRODUCTION VERIFICATION |

## Canonical go-live sign-off rows

These five requirement cells are reproduced from the same canonical [go-live record](v1-launch-acceptance.md#go-live-record). The general approval is recorded in G01 without assigning it to decisions it did not expressly cover.

| ID / gate | Exact required sign-off evidence | Existing evidence and location | Production applicability; outstanding action and responsible party | Classification |
| --- | --- | --- | --- | --- |
| G01 Responsible-party approval | Service ownership, processing/transfer safeguards, notice and acknowledgement decision, retention, subject rights, incident lead, hosting/backups | Operator confirms Revd Chesnay and Michel approved deployment on 10 Dec (P); D privacy/notice registers show specific written decisions open. | Applies. Recover scoped restricted instruments; seek only missing written decisions. Diocese responsible office/Information Officer; MTS owns technical acceptance. | PARTIALLY VERIFIED |
| G02 Candidate and target | Exact release digest, PG16 ledger, role audits, Node 24 checksum, effective four-unit configuration and host probe record | P: both internal manifests passed/four units active; L: old candidate hash; H: partial probes; G: source commits. | Applies. Retain trusted archive digests, run current read-only target/security checks, review C1b and real-unit evidence. MTS release/DBA/host/security. | PARTIALLY VERIFIED |
| G03 Operations | Measured capacity and healthy neighbours, off-host backup and timed restore, on-call alert exercise, support and deputy contacts | H: old one-time host snapshot; L: disposable recovery; P: active units. No production off-host restore/alert receipts found. | Applies. Capacity, backup/restore, monitoring and contacts acceptance. MTS operations/backup custodian and designated contacts. | REQUIRES PRODUCTION VERIFICATION |
| G04 Providers and users | Approved bounded test windows with actual results, human accessibility/device review, approved communications | P: partial live mail; L: mocks/axe; D: window and human records open. | Applies. Reconcile provider window records and physical-device sign-off; approve communications. MTS provider/QA and Diocese owner for scoped window. | REQUIRES HUMAN ACCEPTANCE |
| G05 Exposure and rollback | Dated owner decision, actual approver, accepted residual risks, named rollback operator and maintenance window | Operator-confirmed general deployment approval (P); no dated final decision or residual-risk/rollback record found. | Applies. Independent C6 review and final signed GO/NO-GO with residual risks and rollback compatibility. Responsible service owner and independent reviewer. | REQUIRES HUMAN ACCEPTANCE |

No row is NOT APPLICABLE by default. If the responsible party formally excludes confidential PDFs from V1 exposure, L07's live confidential test becomes NOT APPLICABLE **to that approved exposure scope only**; continued fail-closed enforcement and historical-item investigation still apply. A blanket “confidential ready” claim is not supported.

The canonical matrix also has a mandatory **provider-window precondition (W01)** before any live test: “Before any live test, record the provider account, processing approval reference and scope, UTC start/end, operator and observer, named synthetic recipients, approved file hashes/sizes, exact message classes, maximum sends/scans, current usage, stop criteria and who can withdraw access. Isolate the test queue and restrict ingress. Verify contract, location and retention evidence independently of a successful API call.” Source: [launch matrix](v1-launch-acceptance.md#separate-provider-window-approvals), 23 Nov 2026, local candidate planning (**L/D**); 10 Dec production invitation mail occurred (**P**) but no complete window record was supplied. It applies to any further Resend or Bouncer live test. Outstanding: recover the actual existing window record or obtain a scoped approval before new I/O; MTS provider operator and Diocese responsible office. **Classification: EVIDENCE MISSING** for the historical complete window, **REQUIRES GOVERNANCE APPROVAL** for a new confidential Bouncer window.

## Completed obligations supported by recovered evidence

| Obligation | Supported result and limit |
| --- | --- |
| General diocesan deployment approval | OPERATOR-CONFIRMED by the user's 10 Dec 2026 statement naming Revd Chesnay and Michel. No written or scoped decision inferred. |
| Running release and invitation correction | P: active `5edb508`, admin `64075ef`, both internal manifests passed, four services active; Unix socket bind was restored for the successful invitation. Preserve both releases. Independent archive/provenance and effective host configuration remain open. |
| Reviewer and repository production journey | P: mailbox acceptance, authenticated assignment/review/acceptance and notifications. Exact-revision/history/negative controls and provider receipts remain open. |
| Core local security and workflow tests | L: migration/RLS, 4 MiB, reviewer authorization, safe feedback, private streaming/audits, mock Bouncer, capture mail and Chromium/axe passed on disposable targets. Do not rerun without a concrete discrepancy. |
| Local recovery | L: 23 Nov paired encrypted dump/object restore, tamper/key checks, evidence and leases passed on isolated PG18. Production PG16/off-host/key custody/timing remain open. |
| Earlier host isolation | H: Case 004 C1a and runtime exceptions passed with rollback/neighbours reported unchanged. C1b and current real-unit acceptance remain open. |

## Specific governance decisions still to reconcile

| Decision | Exact source requirement and current evidence | Responsible party / next step |
| --- | --- | --- |
| Processing/ownership and notice | [Privacy register V1 launch record](privacy-approval-register.md#v1-launch-decision-record--23-november-2026) calls for a **written decision** covering purposes and special personal information, named owner/deputy/Information Officer and rights contact; notice wording/version/acknowledgement rollout requires its own approval. General deployment approval is operator-confirmed; no instrument or adopted notice record was found. | Diocese responsible office/Information Officer: recover scoped written record; decide outstanding text/version and existing-user treatment. |
| Confidential Bouncer transfer | Same register requires a **signed decision specifically covering complete confidential PDFs**, contract/subprocessors/locations, international-transfer safeguards, retention, incident contact, revocation and account. [Migration 0040/runbook](v1-deployment-runbook.md) require a current decision reference at upload/reservation. No signed decision or active production reference was supplied. | Diocese responsible office/Information Officer and legal adviser: recover the specific decision or make one before offering confidential external scanning. MTS verifies the active reference and technical route only afterward. |
| Historical confidential provider IDs | [Restricted investigation procedure](pilot-security-maintenance.md) and [privacy register](privacy-approval-register.md) identify two currently confidential guarded-local records with provider IDs. Their classification, transfer context and provider handling are unresolved; no conclusion of unlawful processing or incident is made. | Responsible office/security: inspect restricted evidence and decide classification, retention/hold and any provider or incident response. |
| Retention, holds, subject rights and incident lead | [Privacy register](privacy-approval-register.md) calls for adopted category durations, holds/disposal, rights intake/verification, incident lead and escalation. Drafts/proposals exist; adopted evidence not found. | Diocese/Information Officer/records and security offices: recover decisions or approve the minimum operative policy and named contacts. |
| Backup custody and recovery objectives | [Privacy register](privacy-approval-register.md) requires approved off-host location/key custodians, retention and RPO/RTO. The 24 h / one business-day figures are proposals only. | MTS infrastructure/service owner with Information Officer: record actual policy and accountable key custodian; technical drill validates it. |
| Reviewer confidentiality and communications | [Privacy register](privacy-approval-register.md) calls for reviewer responsibility/notes handling and approved sender/message classes. Successful mail and review do not document these scoped governance decisions. | Theological governance and service/domain owner: recover or decide before final sign-off. |
| Final exposure and rollback | [Launch go-live record](v1-launch-acceptance.md#go-live-record) requires a dated owner decision, actual approver, accepted residual risks, rollback operator and window; the working matrix must be signed. | Responsible service owner and independent reviewer in C6. |

The approval pack is broader than one signature. These are the **genuinely separate specified decisions** absent from the evidence reviewed; they may exist in restricted diocesan custody. MTS should request those records before asking anyone to repeat an approval.

## C3 — infrastructure: recovered obligations and minimum remaining checks

Case 004 supports the effective read-only `/run`/source boundary, worker runtime exceptions and unchanged neighbours for the synthetic probe on systemd `255.4-1ubuntu8.19`. It **does not close C1b**: the plus control also hid the decoy credential, so the explicit sibling mask was not isolated. [Review sheet A–D](phase-5a-review-decision-sheet.md) is blank, including the written I/O residual-risk decision. Earlier N1–N5 and N8/N8b need an independent carry-forward decision tied to the final unit revision. Most G2/G3 and the real-unit N/S/C/M tests remain unreported. Host stability and the fact that all units run do not prove negative isolation controls.

Batch read-only checks below for current VPS/Ubuntu/systemd package and OS updates, effective four units/slice, namespace and credential metadata (never values), object-tree permissions, Nginx/network listeners, exact Node binary digest, PG16 target marker/ledger/RLS/grants, release hashes, health endpoints, scanner/mail cycle status and provider account attestations. Obtain the archived Case 004 evidence and any later acceptance record before scheduling probes. The minimum controlled tests are the still-required G0–G3/real-unit gates, with C1b Path S or independently signed Path P as specified, and measured all-unit neighbour capacity. Do not repeat a passing probe merely because its record is old if an independent reviewer accepts its exact file-level carry-forward.

## C4 — recovery and operations

The [local recovery result](../.local/phase4-recovery-result.json) passed on 23 Nov with synthetic PG18 clusters, authenticated encryption, wrong-key/tamper rejection, paired DB/object restore, immutable evidence, pending leases, provider markers and a restored confidential approval/withdrawal check. This is useful **implementation evidence**, and no repeat local drill is justified just to re-obtain the same result. It does not meet the canonical quiesced **production** backup/off-host/isolated **PG16**/key-custodian/timed RPO-RTO requirement. Search restricted operational custody for backup schedules, success/failure records, ciphertext digest and off-host custody, retention/holds, key recovery and a paired restore first. If no matching result exists, perform the exercise below without restoring over production.

Recovery objectives remain proposals (24 h RPO, one business-day RTO) until adopted. Check release retention for both paths, live backup age, disk/inodes, worker schedule and heartbeat, queue/lease/exhausted state, alert route and acknowledgement, incident ownership, and application/schema/grant compatibility for each rollback candidate. OPS-2026-12-10-01 can affect **L15/G03**: intermittent failed cycles require cause/impact and alert evidence, even though later delivery succeeded. Keep its fix deferred; accept operational risk only through the named decision process. Support contact, deputy, privacy channel and tested handover remain outstanding unless restricted evidence is recovered.

## C5 — finite remaining human device/accessibility checklist

Automated Chromium viewports (320, 390, 768, 1440 px), axe and the browser journeys in [browser acceptance](browser-acceptance.md) cover the implemented flows locally, but neither physical Safari/Android nor human assistive technology. For each item record tester, date, OS/browser/AT version, release, expected/observed result, issue/retest and sign-off. Use disposable identities and synthetic non-confidential PDFs. One coordinated journey can cover multiple items; avoid retesting every automated assertion.

1. Desktop keyboard and one screen reader (NVDA/VoiceOver): registration, verification, login/reset, approval/rejection, reviewer invitation/acceptance, assignment, return/accept, repository and private download; check focus order/visibility, dialog return, labels and status announcements.
2. iPhone Safari/VoiceOver and Android Chrome/TalkBack: sign-in cookie persistence/expiry, file picker, PDF upload/status, private download/share, reviewer decision dialog, errors, rotation, touch targets and keyboard overlays.
3. 200%/400% zoom or platform text scaling, high contrast/forced colors and reduced motion: no lost controls, readable validation, focus and reflow on small/mobile and desktop screens.
4. Two disposable accounts and a shared-device sign-out: private content and browser cache unavailable after sign-out, expired/revoked session denied, unassigned reviewer and unrelated account denied; no private response stored for offline reuse.
5. Failure/conflict states: scan pending/outage, email delay, unavailable PDF, submission validation and stale revision. Specifically attempt short reviewer notes in **UX-2026-12-10-01** and verify an announced, actionable error and preserved input. If the issue blocks a required accessible decision, L13 fails and the fix must be separately scheduled before sign-off. Its implementation remains deferred in C2.

The human owner signs L13/G04 only after issue disposition and retest. The existing [manual acceptance sheet](manual-accessibility-acceptance.md) has no completed human results; this list is the minimum consolidated route, not a claim of WCAG conformance.

## C6 — independent closure review conditions

An independent reviewer receives the C2 matrix with primary safe references, exact active/admin release digests and source commits, PG16 ledger/grant/RLS/object inventory, effective host configuration and C1b decision, all required negative controls/capacity results, approved provider windows and received headers, paired backup/restore and recovery timings, live alert receipts, human device sign-off, scoped governance decisions, support/on-call handover and the deferred finding dispositions. The reviewer checks release and schema compatibility, both releases' retention protection, immutable histories, neighbour impact and residual-risk owner/signature. Record reviewer identity/independence, date/time, evidence digest/reference, failures and approved exceptions. The responsible service owner then records a dated final **GO / NO-GO**, exposure scope, rollback operator/window and residual risks. A general diocesan approval cannot substitute for this final acceptance record.

## Execution plan and copy-ready production verification batches

**A — evidence only, now.** Recover any restricted approval/processing instruments, Case 004 files, current host acceptance, archive/provenance, production backup/provider/mail/alert records and physical-device reports. Index safe references without copying proof, bodies, filenames or credentials. MTS release/host/DBA leads; Diocese responsible office for specific decision evidence.

**B — local workstation.** Compare `5edb508` and `64075ef` source/packaging, verify source migration hashes and inspect ignored aggregate results already identified. Only rerun targeted local tests when an evidence discrepancy or release-specific risk is found. No local archive equals a host digest by assumption.

**C — read-only production.** The following commands are *instructions for a later authorised host operator*, not commands run in C2. Use an existing root/DBA session and restricted evidence directory; `set +x`, do not paste raw journals, secret paths or account details into shared tickets. Verify hostname and installation ID against the protected deployment record before using any DB service alias. If the alias is absent or points elsewhere, stop; do not improvise a password. These batches do not change systemd, applications, database, Nginx or providers.

Batch C3.1 — target, active releases, integrity and four service states (root shell):

```bash
set -euo pipefail
set +x
hostnamectl --static
date --iso-8601=seconds
readlink -f /srv/cape-vault/current
test "$(readlink -f /srv/cape-vault/current)" = /srv/cape-vault/releases/v1-5edb508e-b3353bb1
for release in /srv/cape-vault/releases/v1-5edb508e-b3353bb1 /srv/cape-vault/releases/v1-64075efd-invite; do
  test -d "$release"
  (cd "$release" && sha256sum --status --check MANIFEST.sha256)
  printf 'manifest OK: %s\n' "$release"
  stat -c '%U:%G %a %n' "$release" "$release/MANIFEST.sha256"
done
systemctl --version | head -1
dpkg-query -W -f='${Package} ${Version}\n' systemd postgresql-16
systemctl show cape-vault-{web,scanner,approval,reviewer}.service -p Id -p FragmentPath -p DropInPaths -p ActiveState -p SubState -p MainPID -p NRestarts -p Result -p NeedDaemonReload -p Slice
systemctl show cape-vault.slice -p MemoryHigh -p MemoryMax -p CPUQuotaPerSecUSec -p TasksMax -p MemorySwapMax -p IOWeight
```

Compare the SHA-256 result with the **separately trusted** archive/manifest digests; internal self-check alone does not establish provenance. Record the approved Node 24 path and independently trusted checksum from the protected build record, then run `sha256sum /exact/approved/node24/path` for comparison. Do not guess the path or expected digest. Confirm both releases are excluded from automated cleanup using the actual retention configuration; no command here changes it.

Batch C3.2 — effective security, permissions, listeners, health and host headroom (root shell):

```bash
set -euo pipefail
set +x
for unit in cape-vault-{web,scanner,approval,reviewer}.service; do
  systemctl show "$unit" -p User -p Group -p ExecStart -p RootDirectory -p ProtectSystem -p ProtectHome -p PrivateTmp -p PrivateDevices -p NoNewPrivileges -p CapabilityBoundingSet -p RestrictNamespaces -p RestrictAddressFamilies -p ReadOnlyPaths -p ReadWritePaths -p InaccessiblePaths -p BindReadOnlyPaths -p LoadCredential -p RuntimeDirectory -p MemoryCurrent -p TasksCurrent -p CPUUsageNSec -p OOMPolicy
done
stat -c '%U:%G %a %n' /var/lib/cape-vault /var/lib/cape-vault/objects /etc/cape-vault /opt/cape-vault/libexec/cape-vault-ns-launch
namei -l /var/lib/cape-vault/objects
ss -ltn
ss -lx | grep -E 'postgresql|cape-vault' || true
free -h
df -h /var/lib/cape-vault/objects
df -i /var/lib/cape-vault/objects
cat /proc/pressure/{cpu,memory,io}
curl --silent --show-error --max-time 5 --include http://127.0.0.1:3300/health/live
curl --silent --show-error --max-time 5 --include http://127.0.0.1:3300/health/ready
```

Run the health calls only after confirming the approved loopback listener is `127.0.0.1:3300`; otherwise substitute its **documented** exact port. `degraded`/HTTP 200 can be valid for scanner-only unready state; worker and provider checks are separate. Save effective unit output under restricted custody because it includes credential **paths**. It must never include credential contents. Compare network/firewall/Nginx headers, body limit, TLS and shared rate-limit configuration with the approved vhost separately; `nginx -T` can expose unrelated apps' configuration, so review only its dedicated vhost in restricted custody.

Batch C3.3/C4.1 — guarded database and aggregate monitoring (DBA session with an **existing, approved** libpq service alias and read-only permission):

```bash
set -euo pipefail
set +x
test -n "${CAPE_MONITOR_SERVICE:?set the approved protected libpq service alias}"
psql -X -v ON_ERROR_STOP=1 --dbname="service=$CAPE_MONITOR_SERVICE" -c "BEGIN READ ONLY; SELECT current_database(), session_user, current_setting('server_version'); SELECT count(*) AS app_rls_tables FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname='app' AND c.relkind='r' AND c.relrowsecurity; COMMIT;"
psql -X -v ON_ERROR_STOP=1 --dbname="service=$CAPE_MONITOR_SERVICE" -f /srv/cape-vault/current/ops/v1-monitor.sql
```

The first count is a quick signal, not a 41-hash/grant audit. After DBA target-marker and role verification, run the documented **read-only** `production-maintenance.ts check` from the active release through the existing scoped operator credential mechanism; the runbook's `systemd-run` creates a transient unit and belongs to controlled operational authorization, not this strictly read-only batch. Use its full output to compare all 41 hashes through 0040, 30 RLS app tables, functions, triggers and grants. Do not run `migrate`, `grants` or approval commands. A separate guarded `storage-inventory.ts --verify` under the documented scoped operator mount checks current objects without changing them; schedule it only after the same credential/mount review. Preserve historical provider IDs without printing them into the shared report.

Batch C4.2 — worker/backup/alert status (root shell, restricted output):

```bash
set -euo pipefail
set +x
systemctl list-timers --all 'cape-vault*'
for unit in cape-vault-{scanner,approval,reviewer}.service; do
  systemctl show "$unit" -p ActiveState -p SubState -p NRestarts -p Result -p ExecMainStatus -p StateChangeTimestamp
  journalctl -u "$unit" --since '2026-12-10 14:20:00' --until '2026-12-10 15:00:00' --no-pager --output=short-iso | grep -F 'worker.cycle' || true
done
systemctl --failed --no-pager
stat -c '%U:%G %a %y %n' /var/backups/cape-vault 2>/dev/null || true
```

Restrict and sanitize journal output before sharing. A backup directory timestamp or timer listing is **not** proof of encrypted off-host custody, restorable content or alert receipt. Inspect the actual approved scheduler/collector and backup manifest under restricted custody. Do not list backup filenames or contents in the release record. Obtain provider domain status, Bouncer contract/tier/location and Resend delivery headers/receipts through approved account read-only views; no API key or live test send is needed for this evidence lookup.

**D — controlled exercises, separately authorised.** Batch by one restricted synthetic provider window, one host isolation/capacity window, one quiesced backup/isolated restore window, and one alert/incident/restart window. The host owner approves target, neighbour baseline, command bundle and stop/rollback; Diocese responsible office approves provider/processing scope where required. See the [host test §1 approval sheet](phase-5a-host-acceptance-tests.md#1-approval-sheet--every-temporary-change-nothing-else), [runbook](v1-deployment-runbook.md) and [provider windows](v1-launch-acceptance.md#separate-provider-window-approvals). Restrict ingress, use synthetic accounts/PDFs and exact quotas, preserve pre/post cgroup, queue, neighbour and provider counts. Stop on isolation mismatch, unapproved transfer, unexpected recipient, hash difference, quota anomaly or neighbour regression. Host rollback removes only attributed probe fixtures and restores baseline; provider ambiguity remains held; application rollback requires schema/grant compatibility review and preserves immutable history. A production backup exercise quiesces only Cape writers, takes a paired encrypted DB/object copy, verifies off-host ciphertext, then restores to **new isolated PG16** with providers blocked and a separately recovered key. Measure RPO/RTO and reconcile approval references before any scanner start. No destructive restore against production.

**E — human/governance.** Reconcile the general approval against the exact written processing/notice/retention/rights/incident/hosting requirements; obtain the separate signed confidential Bouncer decision only if that route is offered; resolve the two historical provider-ID classifications; obtain physical-device/assistive-technology sign-off and a dated final GO/NO-GO with residual-risk, rollback and on-call owners. No signed specific decision has been inferred from the general approval.

## Recommended sequence and present verdict

1. **C3:** recover host/source evidence, run C3 read-only batches, independently decide C1b and carry-forward, then execute only the missing controlled isolation/capacity/provider tests.
2. **C4:** reconcile existing production backup, alert and worker records; perform only missing paired restore and monitoring/incident exercises, with current approval-reference checks and no production overwrite.
3. **C5:** run the consolidated human checklist on the current release and document UX issue disposition against L13.
4. **C6:** independent reviewer checks the complete matrix, exact releases, governance instruments, handover and residual risks; owner records the final dated GO/NO-GO.

**Verdict:** **GO to Phase C3 evidence collection and authorised read-only verification. NO-GO to formal V1 closure and unrestricted confidential readiness.** The two deferred findings remain in the [maintenance register](v1-support-and-feedback.md); their acceptance impact is L13/G04 for the apparent validation failure if reproduced as inaccessible, and L15/G03 for intermittent worker failures. Neither is implemented in C2. Documentation changed: this reconciliation and cross-references in the production record, privacy register and launch matrix. Verification for C2 is repository/history/artifact inspection plus documentation checks only; no production result was generated.
