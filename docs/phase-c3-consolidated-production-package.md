# Consolidated V1 production execution package

> **Superseded for execution by the [C4 final execution package](phase-c4-final-execution-package.md).** The script digests below are historical. Scripts 01, 30 and 31 have been revised, and 05/06/30 are replaced in the read-only batch by `10-readonly-consolidated-diagnostic.sh`. Use only the C4 digests.

**Prepared 10 December 2026; not executed in production. Verdict: NO-GO for a release window until the gates below are signed.** The [C2 matrix](phase-c2-production-acceptance-reconciliation.md) and [C3 record](phase-c3-production-infrastructure-acceptance.md) remain canonical. This package preserves the current application release `v1-5edb508e-b3353bb1` and separate administrative invitation release `v1-64075efd-invite`. Revd Chesnay and Michel's deployment approval is operator-reported; no written record was fabricated or interpreted as approval of separate privacy decisions.

## Local artifact and verified scripts

All paths below are relative to the repository. `.local/` is Git-ignored. The new archive passed build, standalone runtime import, required reviewer-invitation inclusion, extraction and internal manifest verification. Scripts use Bash strict mode, disable tracing and pagers, check host/identity/prerequisites, bound external commands, and emit fixed safe fields. New scripts passed `bash -n`, ShellCheck and embedded Python syntax validation. Live `systemd`, cgroup, namespace, HTTPS, provider and backup semantics cannot be run from this workstation.

| Item | SHA-256 | Identity and purpose |
| --- | --- | --- |
| `.local/releases/cape-vault-v1-HuhIjVVN.tar.gz` | `5eb1351294c7538bd21823e27f4df7073540cba90ee3d5446c336922a2db2d4e` | Local immutable application candidate; includes reviewer invitation operator. |
| `.local/production-verification/final/01-readonly-predeployment.sh` | `c452288c61d6538bde06b838fba61f4cf42b3ea6306bce8720a121a0942dd75f` | Root; archive digest, retained releases, four services and scanner status-path mount/read preflight. It observes mount flags, not an actual write-denial experiment. |
| `.local/production-verification/final/02-controlled-release-activation.sh` | `45aca5eb1571d5111a5ada9fc7e1675ca7757a8211bb95de46be00839bebd689` | Root; **future approved mutation only**. Exact archive, release/env guard, four Cape units only. |
| `.local/production-verification/final/04-readonly-postdeployment-acceptance.sh` | `9796f8294bf317d0c328bda92ce090333157667d4feccc669eea134837a63bd3` | Root; active/admin releases, four units, provider/key scope, worker/quota observation and loopback/HTTPS `ready`. |
| `.local/production-verification/final/05-readonly-backup-status.sh` | `4d6390c36fb37532e590b475cce948779efe261af5a1b1045981e0fc8b8e6b4e` | Root; bounded backup scheduler/file metadata, tool availability; no archive or key reads. |
| `.local/production-verification/final/06-readonly-worker-monitoring.sh` | `7c54b518c8e30b3c5d0dede7af9f2e05c6ff6039864f1be6dba63e57f6d701fa` | Root; aggregate worker cycle and failure evidence without raw journals. |
| `.local/production-verification/final/08-local-node-provenance.sh` | `7e60db70120931fb36adcdd5f067cba33e240dcb23754ddaaa41e30427b204e1` | Workstation only; official Node archive/extracted executable comparison. Do not SCP to VPS. |
| `.local/production-verification/final/09-controlled-rollback.sh` | `12ac010ad0154f6f55124a7a321ee3538789d2cb9244b6bc7756180ca85f4d19` | Root; **future separately approved mutation only**, after data compatibility and ambiguous-job reconciliation. |
| `.local/production-verification/final/30-readonly-capacity-baseline.sh` | `c774c53e91ec4fdeb95fdbac7f5df5f3ddfd6e4cd5ef907f799023a2438fabee` | Root; current cgroup, host and object capacity plus nominated neighbour counts. |
| `.local/production-verification/final/31-controlled-capacity-observer.sh` | `1056b599d401b3f84841b25efe34f9e7952b6b9838e6e7be0e05b0e0c1d5fcb1` | Root; **approved workload observer only**; it does not generate load or call providers. |
| `.local/production-verification/final/32-readonly-c1b-evidence-index.sh` | `694e8f6d6b171b6d5703d422350a7fe00b77a5b06731e7c34412eea8f4d3512d` | Root; package revision, mask-set and restricted Case 004 evidence index; independent sign-off still required. |

The archive is built from the current uncommitted working tree, so the production approval packet must retain the reviewed diff, exact archive digest, toolchain and source state. There is no commit or push. The official [Node 24.22.3 release](https://nodejs.org/en/blog/release/v24.22.3) publishes archive SHA-256 `4f2b175a6d53a5c617a80dba2676238a0688cef28c6da4eba35c7d844e66fcfb`; independently extracted `bin/node` hashes to the operator-reported executable `a7ec1b37e6ff9d187e4198c5b6df9a4eb1c74dd31804fb3bac55cc4ceca1ac01`. No distribution signature was separately checked.

## First executable operator batch: passive evidence

The operator may review and transfer the archive and the read-only scripts in one SCP call. The identity is the existing deploy SSH key; the scripts themselves run as root via sudo. The archive transfer is inert. The Node provenance script is local only. These commands do not connect this workstation to production autonomously:

```sh
scp -i ~/.ssh/id_ed25519 .local/releases/cape-vault-v1-HuhIjVVN.tar.gz .local/production-verification/final/{01-readonly-predeployment,05-readonly-backup-status,06-readonly-worker-monitoring,30-readonly-capacity-baseline,32-readonly-c1b-evidence-index}.sh deploy@vm400masc.kbsktrading.net:~/
```

On the VPS, from the deploy login shell, run only these **read-only** commands and return the sanitised `FINAL_PRE`, `FINAL_BACKUP`, `FINAL_OPS`, `CAP_BASELINE` and `C1B_INDEX` lines:

```sh
sudo bash "$HOME/01-readonly-predeployment.sh" "$HOME/cape-vault-v1-HuhIjVVN.tar.gz"
sudo bash "$HOME/05-readonly-backup-status.sh"
sudo bash "$HOME/06-readonly-worker-monitoring.sh"
sudo bash "$HOME/30-readonly-capacity-baseline.sh"
sudo bash "$HOME/32-readonly-c1b-evidence-index.sh"
```

Expected: `FINAL_PRE|archive_digest|PASS`, retained release and four status-directory mount checks pass; backup and monitoring scripts return bounded metadata; capacity reports actual 512/640 MiB, no new OOM/pressure and adequate object floor; C1b index confirms exact systemd package and mask configuration. A missing backup, monitor, Case 004 source or unsafe runtime path is a finding, not an invitation to create a substitute or change permissions. If the preflight cannot read the status directory from web's namespace or finds it writable there, **stop the release**; any mount/permission correction needs a separate infrastructure review. The preflight does not independently prove write denial. Do not rerun C3-1 through C3-5 passes without a discrepancy.

## Acceptance and controlled window sequence

1. Reconcile passive output against L14–L16, G02/G03 and C1b. Obtain independent C1b Path P signed residual-risk acceptance after inspecting Case 004 primary evidence, or separately authorize the discriminating Path S synthetic pair. Effective peer denial and projection alone do not prove mask attribution.
2. Approve the [bounded capacity exercise](phase-c3-host-capacity-c1b-execution-package.md), named synthetic workload, PM2/other-neighbour observers and immediate stop owner. Transfer `31-controlled-capacity-observer.sh` separately, only for this approved window. Record peak, queues, CPU/pids/pressure/OOM, neighbour latency/restarts, recovery and 24–48 h observations. Retain 512/640 MiB only with a signed all-four-service tier decision; otherwise review a measured larger/dedicated allocation separately. Do not automatically install the 1024/1280 MiB candidate. Live Bouncer/Resend work requires separate provider/recipient approval.

   ```sh
   scp -i ~/.ssh/id_ed25519 .local/production-verification/final/31-controlled-capacity-observer.sh deploy@vm400masc.kbsktrading.net:~/
   ```

   After setting the nonsecret approved `CAPE_CAPACITY_APPROVAL_REF`, host-owner `CAPE_NEIGHBOUR_UNITS`, `CAPE_PM2_OWNER_OBSERVER=YES` and `CAPE_APPROVED_WORKLOAD_STOP_READY=YES` in the deploy shell, the VPS command is:

   ```sh
   sudo --preserve-env=CAPE_CAPACITY_APPROVAL_REF,CAPE_NEIGHBOUR_UNITS,CAPE_PM2_OWNER_OBSERVER,CAPE_APPROVED_WORKLOAD_STOP_READY bash "$HOME/31-controlled-capacity-observer.sh" --approved-observation
   ```
3. Reconcile actual production paired encrypted backup scheduling, off-host destination, retention/hold, key custody, authentication/integrity and an isolated PG16 restore with measured and adopted RPO/RTO. [Recovery procedure](phase-c3-consolidated-operations-acceptance.md#controlled-recovery-exercise--l14g03) lists the exact prerequisites. A destructive or live-database restore is excluded. A production restore script is not released until the real protected service names, encrypted scratch/off-host destination, custodian and isolated target are approved; inventing these would bypass the existing guarded connection design.
4. Reconcile current scanner/approval/reviewer queue age and worker cycles, OPS-2026-12-10-01, backup-age and alert delivery/acknowledgement, on-call deputy/escalation, and retention of **both** releases. Run the synthetic alert exercise only under its separate approval. Complete the concise [human checklist](phase-c3-consolidated-operations-acceptance.md#operational-and-human-acceptance--l13l15-g03g04g05) on physical mobile and assistive-technology devices. Preserve deferred UX-2026-12-10-01 unless it blocks an accessible mandatory decision. Obtain the specific privacy/retention and final exposure decisions; confidential scanning remains disabled.
5. Only after the above is signed, review the exact controlled activation script and transfer it with the postdeployment and rollback scripts:

   ```sh
   scp -i ~/.ssh/id_ed25519 .local/production-verification/final/{02-controlled-release-activation,04-readonly-postdeployment-acceptance,09-controlled-rollback}.sh deploy@vm400masc.kbsktrading.net:~/
   ```

   `02-controlled-release-activation.sh` requires root, a nonsecret `CAPE_WINDOW_APPROVAL_REF`, `CAPE_DEPLOY_APPROVED=YES`, `CAPE_PREDEPLOY_PASS=YES`, `CAPE_BACKUP_ACCEPTED=YES`, `CAPE_RESTORE_ACCEPTED=YES`, `CAPE_C1B_ACCEPTED=YES`, `CAPE_CAPACITY_ACCEPTED=YES`, `CAPE_ALERT_ACCEPTED=YES`, `CAPE_HUMAN_ACCEPTED=YES` and separately `CAPE_PROVIDER_USAGE_APPROVED=YES`. These are operator attestations after primary evidence review; no script can create the approval. The scanner starts one authenticated Bouncer usage GET, so provider-use authorization must include that call. Run as `sudo` root with those variables deliberately supplied under the approved window:

   ```sh
   sudo --preserve-env=CAPE_WINDOW_APPROVAL_REF,CAPE_DEPLOY_APPROVED,CAPE_PREDEPLOY_PASS,CAPE_BACKUP_ACCEPTED,CAPE_RESTORE_ACCEPTED,CAPE_C1B_ACCEPTED,CAPE_CAPACITY_ACCEPTED,CAPE_ALERT_ACCEPTED,CAPE_HUMAN_ACCEPTED,CAPE_PROVIDER_USAGE_APPROVED bash "$HOME/02-controlled-release-activation.sh" "$HOME/cape-vault-v1-HuhIjVVN.tar.gz"
   ```

   Expected: `preconditions=PASS_OPERATOR_ATTESTED`, `release_integrity=PASS`, `release_switch=PASS`, `result=POSTDEPLOYMENT_CHECK_REQUIRED`. On any partial failure, contain only Cape units, preserve old/new releases, environment backup, queue/lease/provider evidence and obtain a reviewed rollback decision. The activation never runs migrations or changes resource limits, proxy, credentials, admin release or confidential approval.
6. After activation, set only the public, approved HTTPS origin in `CAPE_APPROVED_ORIGIN` and run the read-only acceptance script as root:

   ```sh
   sudo --preserve-env=CAPE_APPROVED_ORIGIN bash "$HOME/04-readonly-postdeployment-acceptance.sh"
   ```

   Expected: four active units, web/scanner both Bouncer, key presence only in scanner, fresh worker and quota observations, and loopback **and** HTTPS `status=ready`. A 200 response with `degraded` fails. A successful usage endpoint is not a new scan, so independently reconcile worker cycles and queue progress. The post script may take roughly three minutes while the initial worker cycle and cache settle. Never force readiness or expose the key to web.
7. If rollback is independently approved and data/ambiguous jobs are reconciled, transfer/run `09-controlled-rollback.sh` as root with `CAPE_ROLLBACK_APPROVED=YES`, `CAPE_ROLLBACK_DATA_COMPATIBLE=YES`, `CAPE_AMBIGUOUS_JOBS_RECONCILED=YES` and a nonsecret `CAPE_ROLLBACK_APPROVAL_REF`. It restores the exact old web environment and application release and restarts only the four Cape units. It retains the candidate and admin releases for forensic review. The expected terminal result is `OLD_RELEASE_HEALTH_REVIEW_REQUIRED`; the old release's known degraded scanner readiness is **not** a full-health pass. No automatic rollback runs on activation failure.

   ```sh
   sudo --preserve-env=CAPE_ROLLBACK_APPROVAL_REF,CAPE_ROLLBACK_APPROVED,CAPE_ROLLBACK_DATA_COMPATIBLE,CAPE_AMBIGUOUS_JOBS_RECONCILED bash "$HOME/09-controlled-rollback.sh"
   ```

## Stop and decision record

Stop at a digest, namespace path, credential scope, database/storage, service, capacity, neighbour, backup integrity/restore, alert, accessible decision or public readiness failure. Stop if any required approval is missing. Do not weaken a mount, grant, scan gate or confidential control to clear the stop. The existing successful production invitation and review journey, PG16/41-migration/RLS audits, child isolation, 35 mount checks, Nginx/HTTPS reachability and object floor remain credited; they are not repeated without a change-specific reason. **Current GO/NO-GO: NO-GO** for controlled release and unrestricted V1 acceptance; the passive operator batch is ready for execution.
