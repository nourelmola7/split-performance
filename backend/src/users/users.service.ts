import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { Prisma, Role, SubscriptionType } from "@prisma/client";

import { PasswordService } from "../auth/password.service";
import { PrismaService } from "../common/prisma/prisma.service";
import { CreateUserDto, type CreateUserSubscriptionDto } from "./dto/create-user.dto";
import { GetUsersQueryDto } from "./dto/get-users-query.dto";
import { ResetPasswordDto } from "./dto/reset-password.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { adminUserSelect, publicUserSelect } from "./users.select";

type AdminUserRecord = Prisma.UserGetPayload<{
  select: typeof adminUserSelect;
}>;

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwordService: PasswordService
  ) {}

  async findAll(query: GetUsersQueryDto) {
    const users = await this.prisma.user.findMany({
      where: query.role
        ? {
            role: query.role
          }
        : undefined,
      select: adminUserSelect,
      orderBy: {
        createdAt: "desc"
      }
    });

    return users.map((user) => this.serializeAdminUser(user));
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id
      },
      select: adminUserSelect
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    return this.serializeAdminUser(user);
  }

  async create(payload: CreateUserDto) {
    await this.assertValidPayload(payload.role, payload.playerProfile, payload.subscription);

    try {
      const hashedPassword = await this.passwordService.hash(payload.password);
      const coachProfileId = payload.playerProfile?.coachUserId
        ? await this.resolveCoachProfileId(payload.playerProfile.coachUserId)
        : null;

      const user = await this.prisma.user.create({
        data: {
          name: payload.name,
          username: payload.username,
          password: hashedPassword,
          role: payload.role,
          coachProfile:
            payload.role === Role.COACH
              ? {
                  create: {}
                }
              : undefined,
          playerProfile:
            payload.role === Role.PLAYER && payload.playerProfile
              ? {
                  create: {
                    service: payload.playerProfile.service,
                    age: payload.playerProfile.age,
                    sportType: payload.playerProfile.sportType,
                    nearestCompetition: payload.playerProfile.nearestCompetition,
                    injuryNotes: payload.playerProfile.injuryNotes,
                    bio: payload.playerProfile.bio,
                    status: payload.playerProfile.status,
                    coach:
                      coachProfileId !== null
                        ? {
                            connect: {
                              id: coachProfileId
                            }
                          }
                        : undefined
                  }
                }
              : undefined,
          subscription:
            payload.role === Role.PLAYER && payload.subscription
              ? {
                  create: this.buildSubscriptionData(payload.subscription)
                }
              : undefined
        },
        select: adminUserSelect
      });

      return this.serializeAdminUser(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException("Username is already in use");
      }

      throw error;
    }
  }

  async update(id: string, payload: UpdateUserDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        id
      },
      select: {
        id: true,
        role: true,
        playerProfile: {
          select: {
            id: true
          }
        },
        subscription: {
          select: {
            id: true
          }
        }
      }
    });

    if (!existingUser) {
      throw new NotFoundException("User not found");
    }

    await this.assertValidPayload(
      existingUser.role,
      payload.playerProfile,
      payload.subscription,
      false
    );

    try {
      const coachProfileId = payload.playerProfile?.coachUserId
        ? await this.resolveCoachProfileId(payload.playerProfile.coachUserId)
        : null;

      const user = await this.prisma.user.update({
        where: {
          id
        },
        data: {
          name: payload.name,
          username: payload.username,
          playerProfile:
            existingUser.role === Role.PLAYER && payload.playerProfile
              ? existingUser.playerProfile
                ? {
                    update: {
                      service: payload.playerProfile.service,
                      age: payload.playerProfile.age,
                      sportType: payload.playerProfile.sportType,
                      nearestCompetition: payload.playerProfile.nearestCompetition,
                      injuryNotes: payload.playerProfile.injuryNotes,
                      bio: payload.playerProfile.bio,
                      status: payload.playerProfile.status,
                      coach:
                        coachProfileId !== null
                          ? {
                              connect: {
                                id: coachProfileId
                              }
                            }
                          : undefined
                    }
                  }
                : {
                    create: {
                      service: payload.playerProfile.service,
                      age: payload.playerProfile.age,
                      sportType: payload.playerProfile.sportType,
                      nearestCompetition: payload.playerProfile.nearestCompetition,
                      injuryNotes: payload.playerProfile.injuryNotes,
                      bio: payload.playerProfile.bio,
                      status: payload.playerProfile.status,
                      coach:
                        coachProfileId !== null
                          ? {
                              connect: {
                                id: coachProfileId
                              }
                            }
                          : undefined
                    }
                  }
              : undefined,
          subscription:
            existingUser.role === Role.PLAYER && payload.subscription
              ? existingUser.subscription
                ? {
                    update: this.buildSubscriptionData(payload.subscription)
                  }
                : {
                    create: this.buildSubscriptionData(payload.subscription)
                  }
              : undefined
        },
        select: adminUserSelect
      });

      return this.serializeAdminUser(user);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new ConflictException("Username is already in use");
      }

      throw error;
    }
  }

  async remove(id: string) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        id
      },
      select: {
        id: true,
        role: true
      }
    });

    if (!existingUser) {
      throw new NotFoundException("User not found");
    }

    await this.prisma.$transaction(async (transaction) => {
      if (existingUser.role === Role.PLAYER) {
        await transaction.nutritionTracking.deleteMany({
          where: {
            playerId: id
          }
        });
        await transaction.preWorkoutCheck.deleteMany({
          where: {
            playerId: id
          }
        });
        await transaction.workoutExercise.deleteMany({
          where: {
            session: {
              playerId: id
            }
          }
        });
        await transaction.workoutSession.deleteMany({
          where: {
            playerId: id
          }
        });
        await transaction.payment.deleteMany({
          where: {
            playerId: id
          }
        });
        await transaction.subscription.deleteMany({
          where: {
            playerId: id
          }
        });
      }

      await transaction.user.delete({
        where: {
          id
        }
      });
    });

    return {
      id
    };
  }

  async resetPassword(id: string, payload: ResetPasswordDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        id
      },
      select: {
        id: true
      }
    });

    if (!existingUser) {
      throw new NotFoundException("User not found");
    }

    const hashedPassword = await this.passwordService.hash(payload.password);

    await this.prisma.user.update({
      where: {
        id
      },
      data: {
        password: hashedPassword
      },
      select: publicUserSelect
    });

    return {
      id,
      passwordReset: true
    };
  }

  private async resolveCoachProfileId(coachUserId: string) {
    const coachProfile = await this.prisma.coachProfile.findFirst({
      where: {
        userId: coachUserId,
        user: {
          role: Role.COACH
        }
      },
      select: {
        id: true
      }
    });

    if (!coachProfile) {
      throw new BadRequestException("Assigned coach not found");
    }

    return coachProfile.id;
  }

  private buildSubscriptionData(payload: CreateUserSubscriptionDto) {
    if (payload.type === SubscriptionType.MONTHS && !payload.totalMonths) {
      throw new BadRequestException("totalMonths is required for month subscriptions");
    }

    if (payload.type === SubscriptionType.SESSIONS && !payload.totalSessions) {
      throw new BadRequestException("totalSessions is required for session subscriptions");
    }

    return {
      type: payload.type,
      totalSessions: payload.type === SubscriptionType.SESSIONS ? payload.totalSessions : null,
      totalMonths: payload.type === SubscriptionType.MONTHS ? payload.totalMonths : null,
      nextRenewalDate: new Date(payload.nextRenewalDate),
      status: payload.status
    };
  }

  private async assertValidPayload(
    role: Role,
    playerProfile: CreateUserDto["playerProfile"] | UpdateUserDto["playerProfile"],
    subscription: CreateUserDto["subscription"] | UpdateUserDto["subscription"],
    creating = true
  ) {
    if (role === Role.PLAYER && creating && !playerProfile) {
      throw new BadRequestException("Player accounts require player profile details");
    }

    if (role !== Role.PLAYER && playerProfile) {
      throw new BadRequestException("Only player accounts can include player profile details");
    }

    if (role !== Role.PLAYER && subscription) {
      throw new BadRequestException("Only player accounts can include subscription details");
    }
  }

  private serializeAdminUser(user: AdminUserRecord) {
    const latestPayment = user.payments[0] ?? null;

    return {
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
      createdAt: user.createdAt,
      playerProfile: user.playerProfile
        ? {
            id: user.playerProfile.id,
            service: user.playerProfile.service,
            age: user.playerProfile.age,
            sportType: user.playerProfile.sportType,
            nearestCompetition: user.playerProfile.nearestCompetition,
            injuryNotes: user.playerProfile.injuryNotes,
            bio: user.playerProfile.bio,
            status: user.playerProfile.status,
            coach: user.playerProfile.coach
              ? {
                  id: user.playerProfile.coach.user.id,
                  name: user.playerProfile.coach.user.name,
                  username: user.playerProfile.coach.user.username
                }
              : null
          }
        : null,
      coachProfile: user.coachProfile
        ? {
            id: user.coachProfile.id,
            assignedPlayersCount: user.coachProfile.players.length
          }
        : null,
      subscription: user.subscription
        ? {
            id: user.subscription.id,
            type: user.subscription.type,
            totalSessions: user.subscription.totalSessions,
            totalMonths: user.subscription.totalMonths,
            nextRenewalDate: user.subscription.nextRenewalDate,
            status: user.subscription.status
          }
        : null,
      latestPayment: latestPayment
        ? {
            id: latestPayment.id,
            amount: Number(latestPayment.amount),
            type: latestPayment.type,
            remainingAmount: Number(latestPayment.remainingAmount),
            invoiceId: latestPayment.invoiceId,
            notes: latestPayment.notes,
            createdAt: latestPayment.createdAt
          }
        : null
    };
  }
}
