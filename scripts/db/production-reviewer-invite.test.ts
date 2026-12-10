import assert from "node:assert/strict";
import { test } from "node:test";
import { digestInvitation, openInvitationProof } from "../../src/lib/reviews/tokens.server.ts";
import {
  inviteProductionReviewer,
  type InvitationTarget,
} from "./production-reviewer-invite-core.ts";

const identity = "xTQryftK8y4CiJV1hpGw5J2KyHfa7nJZ";
const secret = "Disposable-test-auth-secret-with-at-least-32-characters";
const eligible: InvitationTarget = {
  id: identity,
  email: "registered@example.test",
  email_verified: true,
  approval_status: "approved",
  clergy: true,
  reviewer: false,
  pending: false,
};

function harness(target: InvitationTarget | undefined, answer = `INVITE ${identity}`) {
  const calls = { confirm: 0, secret: 0, issue: 0 };
  let issued: { id: string; digest: string; sealed: string; confirmation: string } | undefined;
  const operations = {
    inspect: async (id: string) => {
      assert.equal(id, identity);
      return target;
    },
    confirm: async (expected: string, actual: InvitationTarget) => {
      calls.confirm++;
      assert.equal(expected, `INVITE ${identity}`);
      assert.equal(actual, target);
      return answer;
    },
    readSecret: async () => {
      calls.secret++;
      return secret;
    },
    issue: async (id: string, digest: string, sealed: string, confirmation: string) => {
      calls.issue++;
      issued = { id, digest, sealed, confirmation };
      return "00000000-0000-4000-8000-000000000001";
    },
  };
  return {
    calls,
    operations,
    get issued() {
      return issued;
    },
  };
}

for (const [name, target] of [
  ["missing account", undefined],
  ["different account", { ...eligible, id: "other" }],
  ["unverified mailbox", { ...eligible, email_verified: false }],
  ["missing mailbox", { ...eligible, email: "" }],
  ["unapproved clergy", { ...eligible, approval_status: "pending" }],
  ["missing clergy role", { ...eligible, clergy: false }],
] as const) {
  test(`refuses ${name} before confirmation or secret access`, async () => {
    const h = harness(target);
    await assert.rejects(inviteProductionReviewer(identity, h.operations));
    assert.deepEqual(h.calls, { confirm: 0, secret: 0, issue: 0 });
  });
}

for (const [name, change] of [
  ["active reviewer", { reviewer: true }],
  ["pending invitation", { pending: true }],
] as const) {
  test(`refuses ${name} before confirmation or secret access`, async () => {
    const h = harness({ ...eligible, ...change });
    await assert.rejects(inviteProductionReviewer(identity, h.operations));
    assert.deepEqual(h.calls, { confirm: 0, secret: 0, issue: 0 });
  });
}

test("refuses confirmation mismatch before reading the secret or issuing", async () => {
  const h = harness(eligible, `INVITE ${identity} `);
  await assert.rejects(inviteProductionReviewer(identity, h.operations), /Confirmation mismatch/);
  assert.deepEqual(h.calls, { confirm: 1, secret: 0, issue: 0 });
});

test("issues one encrypted invitation with the exact SQL confirmation", async () => {
  const h = harness(eligible);
  assert.equal(
    await inviteProductionReviewer(identity, h.operations),
    "00000000-0000-4000-8000-000000000001",
  );
  assert.deepEqual(h.calls, { confirm: 1, secret: 1, issue: 1 });
  assert.equal(h.issued?.id, identity);
  assert.equal(h.issued?.confirmation, `INVITE ${identity}`);
  assert.match(h.issued!.digest, /^[0-9a-f]{64}$/);
  assert.match(h.issued!.sealed, /^v1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
  const token = openInvitationProof(h.issued!.sealed, secret, identity);
  assert.equal(digestInvitation(token), h.issued!.digest);
  assert.equal(h.issued!.sealed.includes(token), false);
  assert.equal(h.issued!.sealed.includes(secret), false);
  assert.equal(JSON.stringify(h.issued).includes(secret), false);
});
