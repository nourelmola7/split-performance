import assert from "node:assert/strict";
import { UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

import { AuthService } from "../src/auth/auth.service";
import { PasswordService } from "../src/auth/password.service";
import { PrismaService } from "../src/common/prisma/prisma.service";

type TestCase = {
  name: string;
  run: () => Promise<void>;
};

export function getAuthServiceTests(): TestCase[] {
  return [
    {
      name: "AuthService.login attaches the created activity session to the JWT payload",
      async run() {
        const createdAt = new Date("2026-04-24T10:00:00.000Z");
        const expectedUser = {
          id: "user-1",
          name: "Admin User",
          username: "admin",
          password: "hashed-password",
          role: "ADMIN",
          createdAt
        };
        const jwtPayloads: Array<Record<string, unknown>> = [];
        const prisma = {
          user: {
            findUnique: async () => expectedUser
          },
          activitySession: {
            create: async () => ({
              id: "session-1"
            })
          }
        } as unknown as PrismaService;
        const jwtService = {
          signAsync: async (payload: Record<string, unknown>) => {
            jwtPayloads.push(payload);
            return "signed-token";
          }
        } as unknown as JwtService;
        const passwordService = {
          compare: async () => true
        } as unknown as PasswordService;
        const service = new AuthService(prisma, jwtService, passwordService);

        const result = await service.login({
          password: "secret",
          username: "admin"
        });

        assert.equal(result.access_token, "signed-token");
        assert.deepEqual(jwtPayloads, [
          {
            role: "ADMIN",
            sessionId: "session-1",
            userId: "user-1",
            username: "admin"
          }
        ]);
        assert.deepEqual(result.user, {
          id: "user-1",
          name: "Admin User",
          username: "admin",
          role: "ADMIN",
          createdAt
        });
      }
    },
    {
      name: "AuthService.login rejects invalid credentials",
      async run() {
        const prisma = {
          user: {
            findUnique: async () => null
          }
        } as unknown as PrismaService;
        const jwtService = {} as JwtService;
        const passwordService = {} as PasswordService;
        const service = new AuthService(prisma, jwtService, passwordService);

        await assert.rejects(
          service.login({
            password: "wrong",
            username: "missing"
          }),
          UnauthorizedException
        );
      }
    },
    {
      name: "AuthService.logout only closes the matching active session",
      async run() {
        const findFirstCalls: Array<Record<string, unknown>> = [];
        const updateCalls: Array<Record<string, unknown>> = [];
        const prisma = {
          activitySession: {
            findFirst: async (query: Record<string, unknown>) => {
              findFirstCalls.push(query);
              return {
                id: "session-1"
              };
            },
            update: async (query: Record<string, unknown>) => {
              updateCalls.push(query);
              return query;
            }
          }
        } as unknown as PrismaService;
        const jwtService = {} as JwtService;
        const passwordService = {} as PasswordService;
        const service = new AuthService(prisma, jwtService, passwordService);

        const result = await service.logout("user-1", "session-1");

        assert.equal(findFirstCalls.length, 1);
        assert.deepEqual(findFirstCalls[0], {
          select: {
            id: true
          },
          where: {
            id: "session-1",
            logoutAt: null,
            userId: "user-1"
          }
        });
        assert.equal(updateCalls.length, 1);
        assert.equal(result.data.loggedOut, true);
      }
    }
  ];
}
