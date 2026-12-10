import { createInvitationProof } from "../../src/lib/reviews/tokens.server.ts";

export type InvitationTarget = {
  id: string;
  email: string;
  email_verified: boolean;
  approval_status: string;
  clergy: boolean;
  reviewer: boolean;
  pending: boolean;
};

export async function inviteProductionReviewer(
  identity: string,
  operations: {
    inspect: (identity: string) => Promise<InvitationTarget | undefined>;
    confirm: (expected: string, target: InvitationTarget) => Promise<string>;
    readSecret: () => Promise<string>;
    issue: (
      identity: string,
      digest: string,
      sealed: string,
      confirmation: string,
    ) => Promise<string>;
  },
) {
  if (!/^[A-Za-z0-9_-]{1,128}$/.test(identity)) throw Error("Exact registered user ID required");
  const target = await operations.inspect(identity);
  if (!target || target.id !== identity) throw Error("Exact registered user ID required");
  if (
    !target.email ||
    !target.email_verified ||
    target.approval_status !== "approved" ||
    !target.clergy
  )
    throw Error("Verified, approved clergy identity required");
  if (target.reviewer) throw Error("Reviewer capability is already active");
  if (target.pending) throw Error("An active reviewer invitation is already pending");

  const expected = `INVITE ${identity}`;
  if ((await operations.confirm(expected, target)) !== expected)
    throw Error("Confirmation mismatch");

  // Read the dedicated credential only after confirmation. The proof is never returned
  // to the terminal; SQL commits its digest and encrypted outbox envelope atomically.
  const proof = createInvitationProof(await operations.readSecret(), identity);
  return operations.issue(identity, proof.digest, proof.sealed, expected);
}
