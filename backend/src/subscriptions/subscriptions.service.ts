import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { Role, SubscriptionType } from "@prisma/client";

import type { AuthenticatedUser } from "../auth/interfaces/authenticated-user.interface";
import { PrismaService } from "../common/prisma/prisma.service";
import { CreateSubscriptionDto } from "./dto/create-subscription.dto";
import { GetSubscriptionsQueryDto } from "./dto/get-subscriptions-query.dto";
import { UpdateSubscriptionDto } from "./dto/update-subscription.dto";

@Injectable()
export class SubscriptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: GetSubscriptionsQueryDto) {
    const subscriptions = await this.prisma.subscription.findMany({
      where: {
        playerId: query.playerId,
        type: query.type,
        status: query.status
      },
      include: {
        player: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      },
      orderBy: {
        nextRenewalDate: "asc"
      }
    });

    return subscriptions.map((subscription) => this.serializeSubscription(subscription));
  }

  async create(payload: CreateSubscriptionDto) {
    await this.assertValidSubscriptionPayload(payload.type, payload.totalMonths, payload.totalSessions);
    await this.requirePlayer(payload.playerId);

    const existingSubscription = await this.prisma.subscription.findUnique({
      where: {
        playerId: payload.playerId
      },
      select: {
        id: true
      }
    });

    if (existingSubscription) {
      throw new BadRequestException("Player already has a subscription");
    }

    const subscription = await this.prisma.subscription.create({
      data: {
        player: {
          connect: {
            id: payload.playerId
          }
        },
        type: payload.type,
        totalSessions: payload.type === SubscriptionType.SESSIONS ? payload.totalSessions : null,
        totalMonths: payload.type === SubscriptionType.MONTHS ? payload.totalMonths : null,
        nextRenewalDate: new Date(payload.nextRenewalDate),
        status: payload.status
      },
      include: {
        player: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    return this.serializeSubscription(subscription);
  }

  async update(id: string, payload: UpdateSubscriptionDto) {
    const existingSubscription = await this.prisma.subscription.findUnique({
      where: {
        id
      },
      select: {
        id: true,
        type: true
      }
    });

    if (!existingSubscription) {
      throw new NotFoundException("Subscription not found");
    }

    const type = payload.type ?? existingSubscription.type;
    await this.assertValidSubscriptionPayload(
      type,
      payload.totalMonths,
      payload.totalSessions,
      false
    );

    const subscription = await this.prisma.subscription.update({
      where: {
        id
      },
      data: {
        type,
        totalSessions:
          type === SubscriptionType.SESSIONS
            ? payload.totalSessions ?? undefined
            : null,
        totalMonths:
          type === SubscriptionType.MONTHS
            ? payload.totalMonths ?? undefined
            : null,
        nextRenewalDate: payload.nextRenewalDate
          ? new Date(payload.nextRenewalDate)
          : undefined,
        status: payload.status
      },
      include: {
        player: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    return this.serializeSubscription(subscription);
  }

  async getPlayerSubscription(playerId: string, user: AuthenticatedUser) {
    if (user.role === Role.PLAYER && user.userId !== playerId) {
      throw new ForbiddenException("Players can only view their own subscription");
    }

    if (user.role === Role.COACH) {
      const assignedPlayer = await this.prisma.user.findFirst({
        where: {
          id: playerId,
          role: Role.PLAYER,
          playerProfile: {
            coach: {
              userId: user.userId
            }
          }
        },
        select: {
          id: true
        }
      });

      if (!assignedPlayer) {
        throw new ForbiddenException("Coaches can only view subscriptions for their assigned players");
      }
    }

    const subscription = await this.prisma.subscription.findUnique({
      where: {
        playerId
      },
      include: {
        player: {
          select: {
            id: true,
            name: true,
            username: true
          }
        }
      }
    });

    if (!subscription) {
      return null;
    }

    return this.serializeSubscription(subscription);
  }

  private async requirePlayer(playerId: string) {
    const player = await this.prisma.user.findUnique({
      where: {
        id: playerId
      },
      select: {
        id: true,
        role: true
      }
    });

    if (!player || player.role !== Role.PLAYER) {
      throw new BadRequestException("Subscription requires a valid player");
    }
  }

  private async assertValidSubscriptionPayload(
    type: SubscriptionType,
    totalMonths?: number,
    totalSessions?: number,
    requireTotals = true
  ) {
    if (type === SubscriptionType.MONTHS && requireTotals && !totalMonths) {
      throw new BadRequestException("totalMonths is required for month subscriptions");
    }

    if (type === SubscriptionType.SESSIONS && requireTotals && !totalSessions) {
      throw new BadRequestException("totalSessions is required for session subscriptions");
    }
  }

  private serializeSubscription(subscription: {
    id: string;
    playerId: string;
    type: string;
    totalSessions: number | null;
    totalMonths: number | null;
    nextRenewalDate: Date;
    status: string;
    createdAt: Date;
    updatedAt: Date;
    player: {
      id: string;
      name: string;
      username: string;
    };
  }) {
    return {
      id: subscription.id,
      player: subscription.player,
      playerId: subscription.playerId,
      type: subscription.type,
      totalSessions: subscription.totalSessions,
      totalMonths: subscription.totalMonths,
      nextRenewalDate: subscription.nextRenewalDate.toISOString(),
      status: subscription.status,
      createdAt: subscription.createdAt.toISOString(),
      updatedAt: subscription.updatedAt.toISOString()
    };
  }
}
