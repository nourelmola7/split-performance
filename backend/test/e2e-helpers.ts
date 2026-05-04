import { spawn } from "node:child_process";
import net from "node:net";
import path from "node:path";

import { PrismaClient, type Role } from "@prisma/client";

const testDirectory = __dirname;

export const backendRoot = path.resolve(testDirectory, "..");
export const repoRoot = path.resolve(backendRoot, "..");
export const prismaSchemaPath = path.join(backendRoot, "prisma", "schema.prisma");

export type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue };

export type JsonObject = {
  [key: string]: JsonValue;
};

type RunCommandOptions = {
  args: string[];
  command: string;
  cwd?: string;
  env: NodeJS.ProcessEnv;
  timeoutMs?: number;
};

type RequestResult = {
  body: string;
  headers: Headers;
  status: number;
};

type SeedUserInput = {
  name: string;
  password: string;
  role: Role;
  username: string;
};

export function getObject(value: JsonValue | undefined) {
  if (!value || Array.isArray(value) || typeof value !== "object") {
    throw new Error("Expected an object response payload");
  }

  return value as JsonObject;
}

export function getPrismaCliEntryPath() {
  return path.join(backendRoot, "node_modules", "prisma", "build", "index.js");
}

export function getNextCliEntryPath() {
  return path.join(repoRoot, "node_modules", "next", "dist", "bin", "next");
}

export function buildSchemaDatabaseUrl(baseDatabaseUrl: string, schemaName: string) {
  const databaseUrl = new URL(baseDatabaseUrl);
  databaseUrl.searchParams.set("schema", schemaName);
  return databaseUrl.toString();
}

export function normalizeLoopbackUrl(rawUrl: string) {
  return rawUrl.replace("http://[::1]", "http://127.0.0.1");
}

export async function runCommand({
  args,
  command,
  cwd = backendRoot,
  env,
  timeoutMs = 120_000
}: RunCommandOptions) {
  const normalizedEnv = Object.fromEntries(
    Object.entries(env).filter((entry): entry is [string, string] => typeof entry[1] === "string")
  );

  return new Promise<string>((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      env: normalizedEnv,
      stdio: "pipe"
    });
    let didTimeout = false;
    let stderr = "";
    let stdout = "";
    const timeout = setTimeout(() => {
      didTimeout = true;
      child.kill();
    }, timeoutMs);

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });
    child.on("error", (error) => {
      clearTimeout(timeout);
      reject(error);
    });
    child.on("close", (code) => {
      clearTimeout(timeout);

      if (code === 0 && !didTimeout) {
        resolve(stdout.trim());
        return;
      }

      const failureReason = didTimeout
        ? `Command timed out after ${timeoutMs}ms`
        : `Command failed with exit code ${code}`;

      reject(
        new Error(
          [failureReason, stdout.trim(), stderr.trim()]
            .filter((line) => line.length > 0)
            .join("\n")
        )
      );
    });
  });
}

export async function request(baseUrl: string, pathname: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${pathname}`, init);

  return {
    body: await response.text(),
    headers: response.headers,
    status: response.status
  } satisfies RequestResult;
}

export async function requestJson(baseUrl: string, pathname: string, init?: RequestInit) {
  const result = await request(baseUrl, pathname, init);
  let body: JsonObject = {};

  if (result.body.trim().length > 0) {
    body = JSON.parse(result.body) as JsonObject;
  }

  return {
    ...result,
    body
  };
}

export async function waitForHttpReady(url: string, timeoutMs = 30_000) {
  const deadline = Date.now() + timeoutMs;
  let lastError: unknown = null;

  while (Date.now() < deadline) {
    try {
      const response = await fetch(url, {
        redirect: "manual"
      });

      await response.arrayBuffer();
      return;
    } catch (error) {
      lastError = error;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  throw new Error(
    `Timed out waiting for ${url}${lastError instanceof Error ? `: ${lastError.message}` : ""}`
  );
}

export async function getAvailablePort() {
  return new Promise<number>((resolve, reject) => {
    const server = net.createServer();

    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();

      if (!address || typeof address === "string") {
        server.close();
        reject(new Error("Unable to determine an available port"));
        return;
      }

      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(address.port);
      });
    });
  });
}

export async function seedUser(databaseUrl: string, input: SeedUserInput) {
  const { PasswordService } = await import("../src/auth/password.service");
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: databaseUrl
      }
    }
  });
  const passwordService = new PasswordService();
  const hashedPassword = await passwordService.hash(input.password);

  try {
    await prisma.user.create({
      data: {
        name: input.name,
        password: hashedPassword,
        role: input.role,
        username: input.username
      }
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function dropSchema(baseDatabaseUrl: string, schemaName: string) {
  const prisma = new PrismaClient({
    datasources: {
      db: {
        url: baseDatabaseUrl
      }
    }
  });

  try {
    await prisma.$executeRawUnsafe(`DROP SCHEMA IF EXISTS "${schemaName}" CASCADE`);
  } finally {
    await prisma.$disconnect();
  }
}
