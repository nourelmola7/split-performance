import assert from "node:assert/strict";
import { UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";

import { JwtStrategy } from "../src/auth/strategies/jwt.strategy";
import { PrismaService } from "../src/common/prisma/prisma.service";

type TestCase = {
  name: string;
  run: () => Promise<void>;
};

export function getJwtStrategyTests(): TestCase[] {
  return [
    {
      name: "JwtStrategy.validate accepts an active session",
      async run() {
        const prisma = {
          activitySession: {
            findFirst: async () => ({
              id: "session-1"
            })
          }
        } as unknown as PrismaService;
        const configService = {
          getOrThrow: () => "test-secret"
        } as unknown as ConfigService;
        const strategy = new JwtStrategy(configService, prisma);

        const result = await strategy.validate({
          role: "COACH",
          sessionId: "session-1",
          userId: "user-1",
          username: "coach"
        });

        assert.deepEqual(result, {
          role: "COACH",
          sessionId: "session-1",
          userId: "user-1",
          username: "coach"
        });
      }
    },
    {
      name: "JwtStrategy.validate rejects a logged-out or missing session",
      async run() {
        const prisma = {
          activitySession: {
            findFirst: async () => null
          }
        } as unknown as PrismaService;
        const configService = {
          getOrThrow: () => "test-secret"
        } as unknown as ConfigService;
        const strategy = new JwtStrategy(configService, prisma);

        await assert.rejects(
          strategy.validate({
            role: "PLAYER",
            sessionId: "missing-session",
            userId: "user-2",
            username: "player"
          }),
          UnauthorizedException
        );
      }
    }
  ];
}
