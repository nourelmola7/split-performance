import assert from "node:assert/strict";
import { ForbiddenException } from "@nestjs/common";

import { AnalyticsService } from "../src/analytics/analytics.service";
import { PrismaService } from "../src/common/prisma/prisma.service";
import { PlayersService } from "../src/players/players.service";

type TestCase = {
  name: string;
  run: () => Promise<void>;
};

export function getAuthorizationServiceTests(): TestCase[] {
  return [
    {
      name: "PlayersService.findAll scopes coach player listings to assigned players",
      async run() {
        const findManyCalls: Array<Record<string, unknown>> = [];
        const prisma = {
          user: {
            findMany: async (query: Record<string, unknown>) => {
              findManyCalls.push(query);
              return [];
            }
          }
        } as unknown as PrismaService;
        const service = new PlayersService(prisma);

        await service.findAll(
          {},
          {
            role: "COACH",
            sessionId: "session-1",
            userId: "coach-user-1",
            username: "coach"
          }
        );

        assert.deepEqual(findManyCalls[0]?.where, {
          role: "PLAYER",
          playerProfile: {
            coach: {
              userId: "coach-user-1"
            }
          }
        });
      }
    },
    {
      name: "AnalyticsService.getPlayerAnalytics rejects unassigned coach access",
      async run() {
        const prisma = {
          user: {
            findUnique: async () => ({
              assignedPlanId: "plan-1",
              id: "player-user-1",
              name: "Player One",
              playerProfile: {
                coach: {
                  userId: "other-coach-user"
                }
              },
              role: "PLAYER",
              username: "player"
            })
          }
        } as unknown as PrismaService;
        const service = new AnalyticsService(prisma);

        await assert.rejects(
          service.getPlayerAnalytics("player-user-1", {
            role: "COACH",
            sessionId: "session-1",
            userId: "coach-user-1",
            username: "coach"
          }),
          ForbiddenException
        );
      }
    }
  ];
}
