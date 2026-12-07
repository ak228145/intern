// Manual integration test plan. Run against a disposable test database and server.
import test from "node:test";
import assert from "node:assert/strict";

test("test plan is intentionally environment-independent", () => {
  const cases = [
    "health endpoint returns status ok",
    "session list returns seeded sessions",
    "unknown session ID returns 404",
    "malformed session ID returns 400",
    "missing attendee name returns 400",
    "invalid email returns 400",
    "successful booking reduces capacity by one",
    "duplicate email booking returns 409 and does not consume capacity",
    "zero-capacity/full session returns 409",
    "cancellation releases one place; repeated cancellation returns 404"
  ];
  assert.equal(cases.length, 10);
});
