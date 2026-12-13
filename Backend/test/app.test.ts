import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import type { Pool } from "pg";
import { createApp } from "../src/app.js";

async function get(path: string, checkDatabase: () => Promise<void>) {
  const server = createApp(checkDatabase).listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const { port } = server.address() as AddressInfo;
    const response = await fetch(`http://127.0.0.1:${port}${path}`);
    return { status: response.status, body: await response.json() };
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
      server.closeIdleConnections();
    });
  }
}

test("liveness succeeds without a database connection", async () => {
  const result = await get("/api/health", async () => {
    throw new Error("Database offline");
  });
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { status: "ok" });
});

test("readiness succeeds when the database responds", async () => {
  const result = await get("/api/health/db", async () => {});
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { status: "ok", database: "connected" });
});

test("readiness returns 503 without exposing database error details", async () => {
  const result = await get("/api/health/db", async () => {
    throw new Error("postgresql://secret:password@private-host/database");
  });
  assert.equal(result.status, 503);
  assert.deepEqual(result.body, { status: "error", database: "unavailable" });
});

test("unknown routes return a JSON 404", async () => {
  const result = await get("/api/missing", async () => {});
  assert.equal(result.status, 404);
  assert.deepEqual(result.body, { error: "Not found" });
});

test("authentication quotas distinguish clients seen through a trusted proxy", async () => {
  const database = {
    query: () => { throw new Error("Invalid sign-in must not query the database"); },
  } as unknown as Pool;
  const server = createApp(async () => {}, database, {
    portfolioMode: false,
    trustedProxyCidrs: "127.0.0.1/32",
  }).listen(0, "127.0.0.1");
  try {
    await once(server, "listening");
    const { port } = server.address() as AddressInfo;
    const remainingQuota = async (client: string) => {
      const response = await fetch(`http://127.0.0.1:${port}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Forwarded-For": client },
        body: "{}",
      });
      assert.equal(response.status, 400);
      await response.json();
      return response.headers.get("RateLimit");
    };
    assert.match(await remainingQuota("192.0.2.20") ?? "", /; r=29;/);
    assert.match(await remainingQuota("192.0.2.20") ?? "", /; r=28;/);
    assert.match(await remainingQuota("192.0.2.30") ?? "", /; r=29;/);
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
      server.closeIdleConnections();
    });
  }
});
