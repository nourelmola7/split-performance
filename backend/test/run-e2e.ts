import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import path from "node:path";

import dotenv from "dotenv";
import { Role } from "@prisma/client";

import {
  backendRoot,
  buildSchemaDatabaseUrl,
  dropSchema,
  getObject,
  getPrismaCliEntryPath,
  type JsonObject,
  type JsonValue,
  normalizeLoopbackUrl,
  prismaSchemaPath,
  requestJson,
  runCommand,
  seedUser
} from "./e2e-helpers";

async function main() {
  dotenv.config({
    path: path.join(backendRoot, ".env")
  });

  const baseDatabaseUrl = process.env.DATABASE_URL;

  if (!baseDatabaseUrl) {
    throw new Error("DATABASE_URL must be set before running e2e tests");
  }

  const schemaName = `e2e_${Date.now()}_${randomUUID().replace(/-/g, "")}`;
  const testDatabaseUrl = buildSchemaDatabaseUrl(baseDatabaseUrl, schemaName);
  const prismaCliEntryPath = getPrismaCliEntryPath();
  const env = {
    ...process.env,
    AUTH_RATE_LIMIT_MAX: "2",
    AUTH_RATE_LIMIT_WINDOW_MS: "60000",
    CORS_ALLOWED_ORIGINS: "http://localhost:3000",
    DATABASE_URL: testDatabaseUrl,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? "1d",
    JWT_SECRET: process.env.JWT_SECRET ?? "replace-this-with-a-long-random-secret",
    LEAD_RATE_LIMIT_MAX: "2",
    LEAD_RATE_LIMIT_WINDOW_MS: "60000",
    NODE_ENV: "test",
    PORT: "0",
    TRUST_PROXY: "0"
  };

  process.env = env;

  await runCommand({
    args: [
      prismaCliEntryPath,
      "db",
      "push",
      "--accept-data-loss",
      "--skip-generate",
      "--schema",
      prismaSchemaPath
    ],
    command: process.execPath,
    env
  });
  await seedUser(testDatabaseUrl, {
    name: "E2E Admin",
    password: "AdminPass123!",
    role: Role.ADMIN,
    username: "e2e_admin"
  });

  const { createApp } = await import("../src/bootstrap");

  let app: Awaited<ReturnType<typeof createApp>> | null = null;

  try {
    app = await createApp();
    await app.listen(0);

    const baseApiUrl = normalizeLoopbackUrl(await app.getUrl());

    const health = await requestJson(baseApiUrl, "/api/v1/health");
    const healthData = getObject(health.body.data);
    assert.equal(health.status, 200);
    assert.equal(healthData.status, "ok");
    assert.equal(healthData.database, "ok");

    const adminLogin = await requestJson(baseApiUrl, "/api/v1/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.1"
      },
      body: JSON.stringify({
        username: "e2e_admin",
        password: "AdminPass123!"
      })
    });
    assert.equal(adminLogin.status, 201);
    assert.equal(typeof adminLogin.body.access_token, "string");
    assert.equal(getObject(adminLogin.body.user).username, "e2e_admin");
    const adminToken = adminLogin.body.access_token as string;

    const me = await requestJson(baseApiUrl, "/api/v1/auth/me", {
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    });
    assert.equal(me.status, 200);
    assert.equal(getObject(me.body.data).username, "e2e_admin");

    const unauthenticatedUsers = await requestJson(baseApiUrl, "/api/v1/users");
    assert.equal(unauthenticatedUsers.status, 401);

    const adminOnly = await requestJson(baseApiUrl, "/api/v1/users/admin-only", {
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    });
    assert.equal(adminOnly.status, 200);
    assert.equal(getObject(getObject(adminOnly.body.data).user).role, "ADMIN");

    const playerCreate = await requestJson(baseApiUrl, "/api/v1/users", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${adminToken}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: "E2E Player",
        username: "e2e_player",
        password: "PlayerPass123!",
        role: "PLAYER",
        playerProfile: {
          service: "Strength & Conditioning",
          status: "ACTIVE"
        },
        subscription: {
          type: "MONTHS",
          totalMonths: 1,
          nextRenewalDate: "2026-12-31T00:00:00.000Z",
          status: "ACTIVE"
        }
      })
    });
    assert.equal(playerCreate.status, 201);
    assert.equal(getObject(playerCreate.body.data).username, "e2e_player");

    const playerLogin = await requestJson(baseApiUrl, "/api/v1/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.2"
      },
      body: JSON.stringify({
        username: "e2e_player",
        password: "PlayerPass123!"
      })
    });
    assert.equal(playerLogin.status, 201);
    const playerToken = playerLogin.body.access_token as string;

    const playerForbidden = await requestJson(baseApiUrl, "/api/v1/users/admin-only", {
      headers: {
        Authorization: `Bearer ${playerToken}`
      }
    });
    assert.equal(playerForbidden.status, 403);

    const leadCreate = await requestJson(baseApiUrl, "/api/v1/leads", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.3"
      },
      body: JSON.stringify({
        name: "Lead One",
        age: 22,
        phone: "123456789",
        sport: "Football",
        competition: "Regional League",
        injury: "None",
        notes: "Interested in a performance block",
        service: "Strength"
      })
    });
    assert.equal(leadCreate.status, 201);

    const leads = await requestJson(baseApiUrl, "/api/v1/leads", {
      headers: {
        Authorization: `Bearer ${adminToken}`
      }
    });
    assert.equal(leads.status, 200);
    assert.ok(Array.isArray(leads.body.data));
    assert.ok((leads.body.data as JsonValue[]).some((lead) => (lead as JsonObject).name === "Lead One"));

    const playerLogout = await requestJson(baseApiUrl, "/api/v1/auth/logout", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${playerToken}`
      }
    });
    assert.equal(playerLogout.status, 201);
    assert.equal(getObject(playerLogout.body.data).loggedOut, true);

    const playerAfterLogout = await requestJson(baseApiUrl, "/api/v1/auth/me", {
      headers: {
        Authorization: `Bearer ${playerToken}`
      }
    });
    assert.equal(playerAfterLogout.status, 401);

    const loginFailures = [];

    for (let attempt = 0; attempt < 3; attempt += 1) {
      loginFailures.push(
        await requestJson(baseApiUrl, "/api/v1/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": "203.0.113.10"
          },
          body: JSON.stringify({
            username: "e2e_admin",
            password: "wrong-password"
          })
        })
      );
    }

    assert.deepEqual(
      loginFailures.map((result) => result.status),
      [401, 401, 429]
    );
    assert.ok(loginFailures[2].headers.get("retry-after"));

    const leadAttempts = [];

    for (let attempt = 0; attempt < 3; attempt += 1) {
      leadAttempts.push(
        await requestJson(baseApiUrl, "/api/v1/leads", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-forwarded-for": "203.0.113.11"
          },
          body: JSON.stringify({
            name: `Rate Limited Lead ${attempt}`,
            age: 20 + attempt,
            phone: `555000${attempt}`,
            sport: "Basketball",
            competition: "College",
            injury: "None",
            notes: "Testing lead throttling",
            service: "Conditioning"
          })
        })
      );
    }

    assert.deepEqual(
      leadAttempts.map((result) => result.status),
      [201, 201, 429]
    );
    assert.ok(leadAttempts[2].headers.get("retry-after"));

    console.log("Passed e2e authenticated and public API flow checks");
  } finally {
    if (app) {
      await app.close();
    }

    await dropSchema(baseDatabaseUrl, schemaName);
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
