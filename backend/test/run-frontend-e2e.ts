import assert from "node:assert/strict";
import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { randomUUID } from "node:crypto";
import path from "node:path";

import dotenv from "dotenv";
import { Role } from "@prisma/client";

import {
  backendRoot,
  buildSchemaDatabaseUrl,
  dropSchema,
  getAvailablePort,
  getNextCliEntryPath,
  getObject,
  getPrismaCliEntryPath,
  normalizeLoopbackUrl,
  prismaSchemaPath,
  repoRoot,
  runCommand,
  seedUser,
  waitForHttpReady,
  type JsonObject
} from "./e2e-helpers";

const AUTH_SESSION_COOKIE = "split_performance_session";
const ACCESS_TOKEN_COOKIE = "split_performance_access_token";

type TextResult = {
  body: string;
  headers: Headers;
  status: number;
};

type ServerProcess = {
  child: ChildProcessWithoutNullStreams;
  getLogs: () => string;
};

class CookieJar {
  private readonly cookies = new Map<string, string>();

  apply(headers: Headers) {
    const cookieHeader = Array.from(this.cookies.entries())
      .map(([name, value]) => `${name}=${value}`)
      .join("; ");

    if (cookieHeader) {
      headers.set("Cookie", cookieHeader);
    }
  }

  has(name: string) {
    return this.cookies.has(name);
  }

  store(headers: Headers) {
    const setCookies =
      typeof headers.getSetCookie === "function" ? headers.getSetCookie() : [];

    for (const setCookie of setCookies) {
      const [nameValue, ...attributeSegments] = setCookie.split(";");
      const separatorIndex = nameValue.indexOf("=");

      if (separatorIndex <= 0) {
        continue;
      }

      const cookieName = nameValue.slice(0, separatorIndex).trim();
      const cookieValue = nameValue.slice(separatorIndex + 1);
      const attributes = attributeSegments.map((segment) => segment.trim().toLowerCase());
      const isExpired =
        cookieValue.length === 0 ||
        attributes.includes("max-age=0") ||
        attributes.includes("expires=thu, 01 jan 1970 00:00:00 gmt");

      if (isExpired) {
        this.cookies.delete(cookieName);
        continue;
      }

      this.cookies.set(cookieName, cookieValue);
    }
  }
}

function parseJsonObject(body: string) {
  if (body.trim().length === 0) {
    return {} as JsonObject;
  }

  return JSON.parse(body) as JsonObject;
}

function assertRedirect(result: TextResult, baseUrl: string, expectedPathname: string) {
  assert.ok(
    result.status === 307 || result.status === 308,
    `Expected a redirect response but received ${result.status}`
  );

  const locationHeader = result.headers.get("location");
  assert.ok(locationHeader, "Expected redirect location header");

  const locationUrl = new URL(locationHeader, baseUrl);
  const expectedUrl = new URL(expectedPathname, baseUrl);

  assert.equal(locationUrl.pathname, expectedUrl.pathname);
  assert.equal(locationUrl.search, expectedUrl.search);
}

async function requestWithJar(
  baseUrl: string,
  pathname: string,
  cookieJar: CookieJar,
  init?: RequestInit
) {
  const headers = new Headers(init?.headers);

  cookieJar.apply(headers);

  const response = await fetch(`${baseUrl}${pathname}`, {
    ...init,
    headers,
    redirect: init?.redirect ?? "manual"
  });

  cookieJar.store(response.headers);

  return {
    body: await response.text(),
    headers: response.headers,
    status: response.status
  } satisfies TextResult;
}

async function stopServer(server: ServerProcess | null) {
  if (!server || server.child.exitCode !== null) {
    return;
  }

  server.child.kill();

  await new Promise<void>((resolve) => {
    server.child.once("close", () => {
      resolve();
    });
  });
}

async function startNextServer(frontendEnv: NodeJS.ProcessEnv, frontendPort: number) {
  const nextCliEntryPath = getNextCliEntryPath();
  const normalizedEnv = Object.fromEntries(
    Object.entries(frontendEnv).filter((entry): entry is [string, string] => typeof entry[1] === "string")
  );
  let stderr = "";
  let stdout = "";
  const child = spawn(
    process.execPath,
    [nextCliEntryPath, "start", "--hostname", "127.0.0.1", "--port", String(frontendPort)],
    {
      cwd: repoRoot,
      env: normalizedEnv,
      stdio: "pipe"
    }
  );

  child.stdout.on("data", (chunk) => {
    stdout += chunk.toString();
  });
  child.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
  });

  child.on("close", (code) => {
    if (code !== 0) {
      stderr += `\nNext server exited with code ${code}`;
    }
  });

  const frontendBaseUrl = `http://127.0.0.1:${frontendPort}`;

  try {
    await waitForHttpReady(`${frontendBaseUrl}/auth/login`, 45_000);
  } catch (error) {
    child.kill();
    throw new Error(
      [
        error instanceof Error ? error.message : String(error),
        stdout.trim(),
        stderr.trim()
      ]
        .filter((line) => line.length > 0)
        .join("\n")
    );
  }

  return {
    child,
    getLogs() {
      return [stdout.trim(), stderr.trim()].filter((line) => line.length > 0).join("\n");
    }
  } satisfies ServerProcess;
}

async function main() {
  dotenv.config({
    path: path.join(backendRoot, ".env")
  });

  const baseDatabaseUrl = process.env.DATABASE_URL;

  if (!baseDatabaseUrl) {
    throw new Error("DATABASE_URL must be set before running frontend e2e tests");
  }

  const schemaName = `frontend_e2e_${Date.now()}_${randomUUID().replace(/-/g, "")}`;
  const testDatabaseUrl = buildSchemaDatabaseUrl(baseDatabaseUrl, schemaName);
  const prismaCliEntryPath = getPrismaCliEntryPath();
  const backendEnv = {
    ...process.env,
    AUTH_RATE_LIMIT_MAX: "2",
    AUTH_RATE_LIMIT_WINDOW_MS: "60000",
    CORS_ALLOWED_ORIGINS: "http://127.0.0.1:3000",
    DATABASE_URL: testDatabaseUrl,
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN ?? "1d",
    JWT_SECRET: process.env.JWT_SECRET ?? "frontend-e2e-backend-secret-that-is-32-characters",
    LEAD_RATE_LIMIT_MAX: "2",
    LEAD_RATE_LIMIT_WINDOW_MS: "60000",
    NODE_ENV: "test",
    PORT: "0",
    TRUST_PROXY: "0"
  };

  process.env = backendEnv;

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
    env: backendEnv
  });
  await seedUser(testDatabaseUrl, {
    name: "E2E Admin",
    password: "AdminPass123!",
    role: Role.ADMIN,
    username: "e2e_admin"
  });

  const { createApp } = await import("../src/bootstrap");

  let app: Awaited<ReturnType<typeof createApp>> | null = null;
  let nextServer: ServerProcess | null = null;

  try {
    app = await createApp();
    await app.listen(0);

    const backendBaseUrl = normalizeLoopbackUrl(await app.getUrl());
    const backendApiBaseUrl = `${backendBaseUrl}/api/v1`;
    const frontendPort = await getAvailablePort();
    const frontendBaseUrl = `http://127.0.0.1:${frontendPort}`;
    const frontendEnv = {
      ...process.env,
      AUTH_SESSION_MAX_AGE_SECONDS: "3600",
      BACKEND_API_BASE_URL: backendApiBaseUrl,
      NEXT_PUBLIC_API_BASE_URL: backendApiBaseUrl,
      NODE_ENV: "production",
      SESSION_SECRET:
        process.env.SESSION_SECRET ?? "frontend-e2e-session-secret-thats-long-enough",
      PORT: String(frontendPort)
    };

    await runCommand({
      args: [getNextCliEntryPath(), "build"],
      command: process.execPath,
      cwd: repoRoot,
      env: frontendEnv,
      timeoutMs: 240_000
    });

    nextServer = await startNextServer(frontendEnv, frontendPort);

    const guestJar = new CookieJar();
    const adminJar = new CookieJar();
    const playerJar = new CookieJar();

    const guestDashboard = await requestWithJar(frontendBaseUrl, "/dashboard/admin", guestJar);
    assertRedirect(guestDashboard, frontendBaseUrl, "/auth/login?next=%2Fdashboard%2Fadmin");

    const loginPage = await requestWithJar(frontendBaseUrl, "/auth/login", guestJar);
    assert.equal(loginPage.status, 200);
    assert.ok(loginPage.body.includes("Sign in"));

    const adminLogin = await requestWithJar(frontendBaseUrl, "/api/auth/login", adminJar, {
      body: JSON.stringify({
        password: "AdminPass123!",
        username: "e2e_admin"
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.10"
      },
      method: "POST"
    });
    const adminLoginBody = parseJsonObject(adminLogin.body);
    const adminUser = getObject(getObject(adminLoginBody.data).user);

    assert.equal(adminLogin.status, 200);
    assert.equal(adminUser.name, "E2E Admin");
    assert.equal(adminUser.role, "Admin");
    assert.ok(adminJar.has(AUTH_SESSION_COOKIE));
    assert.ok(adminJar.has(ACCESS_TOKEN_COOKIE));

    const dashboardRootRedirect = await requestWithJar(frontendBaseUrl, "/dashboard", adminJar);
    assertRedirect(dashboardRootRedirect, frontendBaseUrl, "/dashboard/admin");

    const authenticatedLoginPage = await requestWithJar(frontendBaseUrl, "/auth/login", adminJar);
    assertRedirect(authenticatedLoginPage, frontendBaseUrl, "/dashboard/admin");

    const adminDashboard = await requestWithJar(frontendBaseUrl, "/dashboard/admin", adminJar, {
      redirect: "follow"
    });
    assert.equal(adminDashboard.status, 200);
    assert.ok(adminDashboard.body.includes("Control Center"));
    assert.ok(adminDashboard.body.includes("E2E Admin - Admin"));

    const adminMe = await requestWithJar(frontendBaseUrl, "/api/proxy/auth/me", adminJar);
    const adminMeBody = parseJsonObject(adminMe.body);
    const adminMeData = getObject(adminMeBody.data);

    assert.equal(adminMe.status, 200);
    assert.equal(adminMeData.username, "e2e_admin");
    assert.equal(adminMeData.role, "ADMIN");

    const createPlayer = await requestWithJar(frontendBaseUrl, "/api/proxy/users", adminJar, {
      body: JSON.stringify({
        name: "E2E Player",
        password: "PlayerPass123!",
        playerProfile: {
          service: "Strength & Conditioning",
          status: "ACTIVE"
        },
        role: "PLAYER",
        subscription: {
          nextRenewalDate: "2026-12-31T00:00:00.000Z",
          status: "ACTIVE",
          totalMonths: 1,
          type: "MONTHS"
        },
        username: "e2e_player"
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.10"
      },
      method: "POST"
    });
    const createdPlayerBody = parseJsonObject(createPlayer.body);

    assert.equal(createPlayer.status, 201);
    assert.equal(getObject(createdPlayerBody.data).username, "e2e_player");

    const playerLogin = await requestWithJar(frontendBaseUrl, "/api/auth/login", playerJar, {
      body: JSON.stringify({
        password: "PlayerPass123!",
        username: "e2e_player"
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "198.51.100.11"
      },
      method: "POST"
    });
    const playerLoginBody = parseJsonObject(playerLogin.body);
    const playerUser = getObject(getObject(playerLoginBody.data).user);

    assert.equal(playerLogin.status, 200);
    assert.equal(playerUser.name, "E2E Player");
    assert.equal(playerUser.role, "Player");
    assert.ok(playerJar.has(AUTH_SESSION_COOKIE));
    assert.ok(playerJar.has(ACCESS_TOKEN_COOKIE));

    const playerDashboardRedirect = await requestWithJar(frontendBaseUrl, "/dashboard", playerJar);
    assertRedirect(playerDashboardRedirect, frontendBaseUrl, "/dashboard/player");

    const playerAdminRedirect = await requestWithJar(frontendBaseUrl, "/dashboard/admin", playerJar);
    assertRedirect(playerAdminRedirect, frontendBaseUrl, "/dashboard/player");

    const playerDashboard = await requestWithJar(frontendBaseUrl, "/dashboard/player", playerJar, {
      redirect: "follow"
    });
    assert.equal(playerDashboard.status, 200);
    assert.ok(playerDashboard.body.includes("Player Dashboard"));
    assert.ok(playerDashboard.body.includes("E2E Player - Player"));

    const playerMe = await requestWithJar(frontendBaseUrl, "/api/proxy/auth/me", playerJar);
    const playerMeBody = parseJsonObject(playerMe.body);
    const playerMeData = getObject(playerMeBody.data);

    assert.equal(playerMe.status, 200);
    assert.equal(playerMeData.username, "e2e_player");
    assert.equal(playerMeData.role, "PLAYER");

    const failedLoginIpA1 = await requestWithJar(frontendBaseUrl, "/api/auth/login", guestJar, {
      body: JSON.stringify({
        password: "wrong-password",
        username: "e2e_admin"
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.20"
      },
      method: "POST"
    });
    const failedLoginIpA2 = await requestWithJar(frontendBaseUrl, "/api/auth/login", guestJar, {
      body: JSON.stringify({
        password: "wrong-password",
        username: "e2e_admin"
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.20"
      },
      method: "POST"
    });
    const failedLoginIpB = await requestWithJar(frontendBaseUrl, "/api/auth/login", guestJar, {
      body: JSON.stringify({
        password: "wrong-password",
        username: "e2e_admin"
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.21"
      },
      method: "POST"
    });
    const failedLoginIpA3 = await requestWithJar(frontendBaseUrl, "/api/auth/login", guestJar, {
      body: JSON.stringify({
        password: "wrong-password",
        username: "e2e_admin"
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.20"
      },
      method: "POST"
    });

    assert.deepEqual(
      [
        failedLoginIpA1.status,
        failedLoginIpA2.status,
        failedLoginIpB.status,
        failedLoginIpA3.status
      ],
      [401, 401, 401, 429]
    );
    assert.ok(failedLoginIpA3.headers.get("retry-after"));

    const leadAttemptIpA1 = await requestWithJar(frontendBaseUrl, "/api/proxy/leads", guestJar, {
      body: JSON.stringify({
        age: 21,
        competition: "Regional League",
        injury: "None",
        name: "Frontend Lead One",
        notes: "Testing frontend lead flow",
        phone: "100000001",
        service: "Strength",
        sport: "Football"
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.30"
      },
      method: "POST"
    });
    const leadAttemptIpA2 = await requestWithJar(frontendBaseUrl, "/api/proxy/leads", guestJar, {
      body: JSON.stringify({
        age: 22,
        competition: "Regional League",
        injury: "None",
        name: "Frontend Lead Two",
        notes: "Testing frontend lead flow",
        phone: "100000002",
        service: "Strength",
        sport: "Football"
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.30"
      },
      method: "POST"
    });
    const leadAttemptIpB = await requestWithJar(frontendBaseUrl, "/api/proxy/leads", guestJar, {
      body: JSON.stringify({
        age: 23,
        competition: "Regional League",
        injury: "None",
        name: "Frontend Lead Three",
        notes: "Testing frontend lead flow",
        phone: "100000003",
        service: "Strength",
        sport: "Football"
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.31"
      },
      method: "POST"
    });
    const leadAttemptIpA3 = await requestWithJar(frontendBaseUrl, "/api/proxy/leads", guestJar, {
      body: JSON.stringify({
        age: 24,
        competition: "Regional League",
        injury: "None",
        name: "Frontend Lead Four",
        notes: "Testing frontend lead flow",
        phone: "100000004",
        service: "Strength",
        sport: "Football"
      }),
      headers: {
        "Content-Type": "application/json",
        "x-forwarded-for": "203.0.113.30"
      },
      method: "POST"
    });

    assert.deepEqual(
      [leadAttemptIpA1.status, leadAttemptIpA2.status, leadAttemptIpB.status, leadAttemptIpA3.status],
      [201, 201, 201, 429]
    );
    assert.ok(leadAttemptIpA3.headers.get("retry-after"));

    const adminLogout = await requestWithJar(frontendBaseUrl, "/api/auth/logout", adminJar, {
      headers: {
        "x-forwarded-for": "198.51.100.10"
      },
      method: "POST"
    });
    const adminLogoutBody = parseJsonObject(adminLogout.body);

    assert.equal(adminLogout.status, 200);
    assert.equal(getObject(adminLogoutBody.data).loggedOut, true);
    assert.equal(adminJar.has(AUTH_SESSION_COOKIE), false);
    assert.equal(adminJar.has(ACCESS_TOKEN_COOKIE), false);

    const adminAfterLogoutDashboard = await requestWithJar(
      frontendBaseUrl,
      "/dashboard/admin",
      adminJar
    );
    assertRedirect(
      adminAfterLogoutDashboard,
      frontendBaseUrl,
      "/auth/login?next=%2Fdashboard%2Fadmin"
    );

    const adminAfterLogoutMe = await requestWithJar(frontendBaseUrl, "/api/proxy/auth/me", adminJar);

    assert.equal(adminAfterLogoutMe.status, 401);

    console.log("Passed frontend full-stack auth, proxy, redirect, and rate-limit checks");
  } catch (error) {
    const nextLogs = nextServer?.getLogs();

    if (nextLogs) {
      console.error(nextLogs);
    }

    throw error;
  } finally {
    await stopServer(nextServer);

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
