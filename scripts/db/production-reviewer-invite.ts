// Trusted, one-action production operator. Do not import from a web service.
import { createInterface } from "node:readline/promises";
import { connectProductionDatabase } from "../../database/production.server.ts";
import { reviewedMigrationPlan } from "../../database/migration-plan.server.ts";
import { readProductionCredential } from "../production-credential.mjs";
import {
  inviteProductionReviewer,
  type InvitationTarget,
} from "./production-reviewer-invite-core.ts";

const [action, identity] = process.argv.slice(2);
if (
  process.argv.length !== 4 ||
  action !== "invite" ||
  !identity ||
  !process.stdin.isTTY ||
  !process.stdout.isTTY ||
  process.env["BETTER_AUTH_SECRET"] !== undefined
)
  throw Error(
    "Use production-reviewer-invite.ts invite EXACT_ID in a trusted interactive operator unit without an environment auth secret",
  );

const owner = await connectProductionDatabase("operator");
const terminal = createInterface({ input: process.stdin, output: process.stdout });
try {
  const plan = await owner.client.begin("read only", (tx) => reviewedMigrationPlan(tx));
  if (plan.pending.length) throw Error("Current reviewed migrations required");
  const [signature] =
    await owner.client`select to_regprocedure('app.reviewer_operator(text,text,uuid,text,text,text,integer)')::text as name`;
  if (!signature?.["name"]) throw Error("Reviewed reviewer invitation function required");
  const reference = await inviteProductionReviewer(identity, {
    inspect: async (id) => {
      const [row] = await owner.client`select u.id,u.email,u.email_verified,p.approval_status,
        exists(select 1 from app.role_assignments r where r.user_id=u.id and r.role='clergy' and r.revoked_at is null) as clergy,
        exists(select 1 from app.role_assignments r where r.user_id=u.id and r.role='reviewer' and r.revoked_at is null) as reviewer,
        exists(select 1 from app.reviewer_invitations i where i.user_id=u.id and i.state='pending' and i.expires_at>now()) as pending
        from auth.users u join app.clergy_profiles p on p.user_id=u.id where u.id=${id}`;
      return row as InvitationTarget | undefined;
    },
    confirm: async (expected, target) => {
      console.log("Registered ID:", target.id);
      console.log("Verified mailbox:", target.email);
      console.log("Approved clergy:", target.approval_status === "approved" && target.clergy);
      console.log("Reviewer active:", target.reviewer, "Pending invitation:", target.pending);
      console.log(
        "Confirm independently recorded authorization for this exact person before proceeding.",
      );
      return terminal.question(`Type ${expected} to issue a one-hour mailbox invitation: `);
    },
    readSecret: () =>
      readProductionCredential(
        "/run/credentials/cape-vault-operator.service/auth-secret",
        "operator",
        "auth-secret",
      ),
    issue: async (id, digest, sealed, confirmation) => {
      const [row] =
        await owner.client`select app.reviewer_operator('invite',${id},null,${digest},${sealed},${confirmation},null) as id`;
      if (!row?.["id"]) throw Error("Invitation was not recorded");
      return String(row["id"]);
    },
  });
  console.log("Reviewer invitation committed. Reference:", reference);
  console.log(
    "Delivery requires the reviewer notification worker; reviewer access requires explicit mailbox acceptance.",
  );
} catch {
  console.error(
    "Reviewer invitation failed. Verify exact identity, authorization, eligibility and current invitation state; no proof was printed.",
  );
  process.exitCode = 1;
} finally {
  terminal.close();
  await owner.close();
}
