import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import { readFile } from "node:fs/promises";
import { securityHeaders } from "../src/securityHeaders.js";
import { createApp } from "../src/app.js";

test("browser protections cover health, error and HEAD responses", async () => {
  const server = createApp(async () => { throw new Error("offline"); }).listen(0, "127.0.0.1");
  await once(server, "listening");
  try {
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    for (const [path, method, status] of [["/api/health", "GET", 200], ["/api/health/db", "GET", 503], ["/missing", "HEAD", 404]] as const) {
      const response: Response = await fetch(`http://127.0.0.1:${address.port}${path}`, {method});
      assert.equal(response.status, status);
      assert.equal(response.headers.get("X-Frame-Options"), "DENY");
      assert.equal(response.headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
      assert.equal(response.headers.get("X-Content-Type-Options"), "nosniff");
      const policy = response.headers.get("Content-Security-Policy") ?? "";
      assert.match(policy, /(?:^|;\s*)frame-ancestors 'none'(?:;|$)/);
      assert.match(policy, /(?:^|;\s*)object-src 'none'(?:;|$)/);
      assert.doesNotMatch(policy, /script-src[^;]*'unsafe-(?:inline|eval)'/);
    }
  } finally {
    server.closeIdleConnections();
    await new Promise<void>(resolve => server.close(() => resolve()));
  }
});

test("Render header rules match the locally verified policy", async () => {
  const rules = JSON.parse(await readFile(new URL("../../docs/render-security-headers.json", import.meta.url), "utf8")) as {path: string; name: string; value: string}[];
  assert.ok(rules.every(rule => rule.path === "/*"));
  assert.deepEqual(Object.fromEntries(rules.map(rule => [rule.name, rule.value])), securityHeaders);
  assert.equal(rules.length, Object.keys(securityHeaders).length);
});
