import { test } from "node:test";
import assert from "node:assert/strict";
import { readAnswer, whyUnreachable } from "./list-door.mjs";

test("no such function means the door is open", () => {
  assert.equal(readAnswer(404, JSON.stringify({ code: "PGRST202", message: "Could not find the function" })).open, true);
});

test("any other answer means the form's calls would fail", () => {
  assert.equal(readAnswer(404, "<html>not found</html>").open, false);
  assert.equal(readAnswer(503, JSON.stringify({ code: "PGRST002" })).open, false);
});

test("a refused key is reported as unknown, not as closed", () => {
  const { open, says } = readAnswer(401, JSON.stringify({ message: "Invalid API key" }));
  assert.equal(open, null);
  assert.match(says, /env-check/);
});

test("the answer never repeats the body's words", () => {
  const { says } = readAnswer(500, JSON.stringify({ code: "X1", message: "secret-looking detail" }));
  assert.doesNotMatch(says, /secret-looking/);
});

test("a failed request names its cause, so a slow network and a missing host read differently", () => {
  const dns = new TypeError("fetch failed", { cause: Object.assign(new Error("x"), { code: "ENOTFOUND" }) });
  assert.match(whyUnreachable(dns), /ENOTFOUND/);
  const slow = new DOMException("The operation was aborted due to timeout", "TimeoutError");
  assert.match(whyUnreachable(slow), /TimeoutError/);
  assert.match(whyUnreachable(slow), /20 s/);
});
