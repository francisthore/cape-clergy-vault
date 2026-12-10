# V1 production deployment and reviewer invitation record

**Reconciled 10 December 2026 (Africa/Johannesburg). Formal V1 deployment closure: NO-GO on the evidence held here.** The reported application is operational and the reviewer workflow was completed. The operator also confirms Revd Chesnay and Michel approved the deployment. General diocesan deployment approval is therefore **operator-confirmed**, while the specific written, technical and operational acceptance evidence remains to be reconciled. See the [Phase C2 gate record](phase-c2-production-acceptance-reconciliation.md). This record makes no production change.

## Evidence boundary

The production observations in this record were supplied by the operator for 10 December 2026. The repository was inspected locally; there was no production login, host inspection, provider query, deployment, migration, service restart or independent replay of the workflow in this documentation phase. “Verified” in the operator's account means verified in that production session, not independently verified from this workspace. The older [launch matrix](v1-launch-acceptance.md) records local disposable tests and remains historical evidence, not proof of production acceptance.

## Release register and current operating decision

| Role | Host path / source commit | Evidence and disposition |
| --- | --- | --- |
| Application, active through `current` | `vm400masc:/srv/cape-vault/releases/v1-5edb508e-b3353bb1`; `5edb508` | Operator reports internal `MANIFEST.sha256` passed, all four units active, and end-to-end reviewer/repository use. Keep active. |
| Administrative invitation operator, separate | `vm400masc:/srv/cape-vault/releases/v1-64075efd-invite`; `64075ef` | Operator reports internal `MANIFEST.sha256` passed and one invitation transaction committed. Retain for guarded operator use; do not make it the application `current` target. |

The source history confirms `5edb508` is the direct parent of `64075ef` on `feat/self-hosted-migration`. The later commit adds `scripts/db/production-reviewer-invite-core.ts` and `scripts/db/production-reviewer-invite.ts`, changes the operator credential allowlist to include `auth-secret`, updates packaging and focused tests, and updates two runbooks. Web, scanner, approval and reviewer credential allowlists are unchanged. The deployed release comparison was operator-reported to have an updated manifest, those two added scripts and a changed credential loader. Compiled application artifacts also differ. Without a reproducible build comparison, neither binary nor functional equivalence of the two releases is established. No archive digest, full release manifest or host-side diff was supplied to this repository for independent verification.

The repository tracks `bun.lock`. `scripts/package-v1.sh` requires a frozen install on the build host and copies only named runtime inputs and traced dependencies into the archive. It writes a minimal runtime `package.json` and `MANIFEST.sha256`; it does not copy `bun.lock` or another lockfile. Lockfile absence in the inspected deployed artifact locations is therefore consistent with the checked-in packaging policy, not evidence that the build lacked a lockfile. Preserve build provenance and the approved source lockfile with the archive record; this phase did not verify the actual build command or source-to-archive provenance on `vm400masc`.

**Operational decision:** retain both verified releases, keep `current` on `v1-5edb508e-b3353bb1`, and exclude both directories from accidental release-retention cleanup. Do not switch the symlink, restart the four services or execute migrations for this reconciliation. The next normally approved application release must include the invitation operator changes from `64075ef` and pass its own build, manifest, migration-contract and acceptance checks before activation. A rollback or symlink change requires a reviewed application/schema/grant compatibility decision; immutable business and audit history cannot be rolled back. These decisions fit the repository's immutable release and forward-migration design. The earlier [proposed deployment decision](v1-deployment-decision-proposal.md) is a 26 November pre-deployment proposal; no signed adoption or supersession of its acceptance gates is present here.

## Reviewer invitation incident and resolution

The first production invitation attempt exited with `Error: Production database readiness failed`. An isolated diagnostic reported database connection stage `ENOENT`. The operator identified the missing systemd Unix socket bind mapping in the transient unit invocation. The corrected invocation includes:

```text
--property=BindReadOnlyPaths=/run/postgresql:/run/cape-vault/postgresql:rbind
```

After that correction, the operator reports successful database connectivity, authentication and target identity confirmation; a committed invitation transaction; successful operator exit; Resend delivery; mailbox acceptance; authenticated reviewer access; exact resource assignment; theological review; submission acceptance; and relevant messages in the intended inboxes. The reports do not supply a sanitized journal excerpt, invitation/audit reference, provider receipt or independent inbox evidence here. No database password rotation, role/grant change or systemd restriction relaxation was required. The [canonical operator command](v1-deployment-runbook.md) now includes the bind mapping, runs from the administrative release rather than `current`, and uses an exact-ID placeholder. Keep credentials, invitation proof and mailbox links outside this record.

## Production acceptance and handover

| Area | Operator-reported result on 10 December | Evidence still needed for formal closure |
| --- | --- | --- |
| Release integrity and service state | Both internal manifests passed; web, scanner, approval and reviewer services active | Retained safe verification output, archive digests, effective unit/credential/mount record and observation times |
| Invitation and authorization | Separate operator issued invitation; recipient received and explicitly accepted; authenticated review access succeeded | Independent exact-identity authorization record, safe invitation/reviewer event and capability evidence; no proof/token |
| Review and acceptance | Assignment, theological review and submission acceptance succeeded | Sanitized exact-revision assignment/decision/audit references and author-facing safe feedback projection evidence |
| Notification delivery | Reviewer invitation and relevant workflow notifications reached intended inboxes | Bounded provider and recipient evidence for each required message class, including headers/links where approved; queue and retry reconciliation |
| Operational stability | All four units active; two intermittent reviewer worker failures later recovered | Failure categories, journal correlation IDs, queue/lease state and monitor/on-call evidence; see [maintenance register](v1-support-and-feedback.md) |

The duty operator should preserve the two release archives and manifests, the current symlink target, migration/role audit, sanitized acceptance references, worker-cycle journal excerpts, provider receipt references, and the latest paired backup/restore evidence under restricted custody. Continue monitoring worker completion, consecutive failures, queue age and exhausted/ambiguous work. Do not use successful later deliveries to erase earlier failed-cycle evidence. Route the two deferred findings through the [maintenance register](v1-support-and-feedback.md) and keep review access governed by live eligibility, consent and exact revision assignment.

## Final execution package — 10 December 2026

The [C4 final execution package](phase-c4-final-execution-package.md) consolidates the remaining work into six batches (A–F) with pinned script digests.

- **Predeployment failure.** The production predeployment failure (`namespace init unavailable`) was a verification-script defect. Revision 1 expected every unit to run as the storage identity. Approval and reviewer correctly run under their own identities. Revision 2 checks each unit's identity and adds negative status-path checks. No isolation defect was found.
- **Candidate.** The candidate is unchanged and has not been rebuilt.
- **Batch status (operator-reported, revision 2).**
  - Batch A passed: namespace identities, credential isolation, status-directory restrictions and archive integrity.
  - Batch B passed (evidence `/root/cape-final-evidence/20261210T172158Z-11`): maintenance audit exit 0, PG16, 41 migrations, 30 RLS tables, empty scan and notification queues, an unblocked scanner budget, three available documents, zero storage findings and zero active confidential decisions.
  - A Batch B approval reference was present, but its value was not stored. It must come from the operator's own record.
- **Off-site backups.** MTS selected Cloudflare R2 (`cape-vault-backups`). The R2 backup, workstation recovery and monitoring batches are prepared.
  - No production data has been uploaded.
  - Uploads stay disabled until custody, retention and storage-jurisdiction approvals are recorded.
- **Capacity.** The controlled exercise is deferred until the planned VPS upgrade, under a time-bound residual-risk acceptance that the canonical G05 mechanism permits. Limits stay at 512/640 MiB.

## Open closure obligations

The repository's earlier [production readiness gates](v1-production-readiness.md), [launch matrix](v1-launch-acceptance.md), [approval pack](diocese-pilot-approval-pack.md) and [decision proposal](v1-deployment-decision-proposal.md) require more than the reported reviewer journey. The operator-confirmed general approval closes the claim that *all* diocesan deployment approval is absent. It does not establish the separately required written processing/privacy/retention/rights and incident decisions; historical confidential-transfer investigation; effective notice and acknowledgement decision; independent host-isolation and capacity acceptance with neighbour protection; real PG16 migration/RLS/role and release-provenance audit; Bouncer acceptance and specific confidential processing authorization if offered; full Resend deliverability classes and bounded provider evidence; off-host backup and timed isolated restore with key custody/RPO/RTO; tested monitoring, alert delivery and on-call response; physical browser/mobile/assistive-technology acceptance; or a dated final exposure/rollback record. These may have been performed outside the repository, but that evidence was not supplied here. Confidential readiness is not declared. Formal deployment closure remains **NO-GO** until each mandatory item is evidenced or a permitted residual risk is accepted by the named authority in a signed record.
