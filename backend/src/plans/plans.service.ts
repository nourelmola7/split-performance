import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { Prisma, Role } from "@prisma/client";

import type { AuthenticatedUser } from "../auth/interfaces/authenticated-user.interface";
import { PrismaService } from "../common/prisma/prisma.service";
import { publicUserSelect } from "../users/users.select";
import { CreateExerciseDto } from "./dto/create-exercise.dto";
import { CreatePlanDayDto } from "./dto/create-plan-day.dto";
import { CreatePlanMonthDto } from "./dto/create-plan-month.dto";
import { CreatePlanWeekDto } from "./dto/create-plan-week.dto";
import { CreatePlanDto } from "./dto/create-plan.dto";
import { planDetailInclude } from "./plans.select";

@Injectable()
export class PlansService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(user: AuthenticatedUser) {
    return this.prisma.plan.findMany({
      where:
        user.role === Role.COACH
          ? {
              createdById: user.userId
            }
          : undefined,
      include: planDetailInclude,
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  async create(createdById: string, payload: CreatePlanDto) {
    const creator = await this.prisma.user.findUnique({
      where: {
        id: createdById
      },
      select: {
        id: true,
        role: true
      }
    });

    if (!creator || (creator.role !== Role.ADMIN && creator.role !== Role.COACH)) {
      throw new ForbiddenException("Only admins and coaches can create plans");
    }

    return this.prisma.plan.create({
      data: {
        name: payload.name,
        isTemplate: payload.isTemplate,
        createdBy: {
          connect: {
            id: createdById
          }
        },
        months: {
          create: this.buildMonthsCreateInput(payload.months)
        }
      },
      include: planDetailInclude
    });
  }

  async assignPlan(planId: string, playerId: string, user: AuthenticatedUser) {
    const plan = await this.prisma.plan.findUnique({
      where: {
        id: planId
      },
      select: {
        createdById: true,
        id: true
      }
    });

    if (!plan) {
      throw new NotFoundException("Plan not found");
    }

    if (user.role === Role.COACH && plan.createdById !== user.userId) {
      throw new ForbiddenException("Coaches can only assign their own plans");
    }

    const player = await this.prisma.user.findUnique({
      where: {
        id: playerId
      },
      select: {
        id: true,
        role: true,
        playerProfile: {
          select: {
            coach: {
              select: {
                userId: true
              }
            }
          }
        }
      }
    });

    if (!player) {
      throw new NotFoundException("Player not found");
    }

    if (player.role !== Role.PLAYER) {
      throw new BadRequestException("Plans can only be assigned to players");
    }

    if (user.role === Role.COACH && player.playerProfile?.coach?.userId !== user.userId) {
      throw new ForbiddenException("Coaches can only assign plans to their assigned players");
    }

    await this.prisma.user.update({
      where: {
        id: playerId
      },
      data: {
        assignedPlan: {
          connect: {
            id: planId
          }
        }
      }
    });

    return this.prisma.plan.findUnique({
      where: {
        id: planId
      },
      include: planDetailInclude
    });
  }

  async getPlayerPlan(playerId: string, user: AuthenticatedUser) {
    if (user.role === Role.PLAYER && user.userId !== playerId) {
      throw new ForbiddenException("Players can only view their own plan");
    }

    const player = await this.prisma.user.findUnique({
      where: {
        id: playerId
      },
      select: {
        ...publicUserSelect,
        playerProfile: {
          select: {
            coach: {
              select: {
                userId: true
              }
            }
          }
        },
        assignedPlan: {
          include: planDetailInclude
        }
      }
    });

    if (!player) {
      throw new NotFoundException("Player not found");
    }

    if (player.role !== Role.PLAYER) {
      throw new BadRequestException("Requested user is not a player");
    }

    if (user.role === Role.COACH && player.playerProfile?.coach?.userId !== user.userId) {
      throw new ForbiddenException("Coaches can only view plans for their assigned players");
    }

    return player.assignedPlan;
  }

  private buildMonthsCreateInput(months?: CreatePlanMonthDto[]): Prisma.PlanMonthCreateWithoutPlanInput[] {
    return (months ?? []).map((month, monthIndex) => ({
      order: month.order ?? monthIndex + 1,
      weeks: {
        create: this.buildWeeksCreateInput(month.weeks)
      }
    }));
  }

  private buildWeeksCreateInput(weeks?: CreatePlanWeekDto[]): Prisma.PlanWeekCreateWithoutMonthInput[] {
    return (weeks ?? []).map((week, weekIndex) => ({
      order: week.order ?? weekIndex + 1,
      days: {
        create: this.buildDaysCreateInput(week.days)
      }
    }));
  }

  private buildDaysCreateInput(days?: CreatePlanDayDto[]): Prisma.PlanDayCreateWithoutWeekInput[] {
    return (days ?? []).map((day, dayIndex) => ({
      order: day.order ?? dayIndex + 1,
      exercises: {
        create: this.buildExercisesCreateInput(day.exercises)
      }
    }));
  }

  private buildExercisesCreateInput(
    exercises?: CreateExerciseDto[]
  ): Prisma.ExerciseCreateWithoutDayInput[] {
    return (exercises ?? []).map((exercise, exerciseIndex) => ({
      order: exercise.order ?? exerciseIndex + 1,
      name: exercise.name,
      sets: exercise.sets,
      reps: exercise.reps,
      time: exercise.time,
      rest: exercise.rest,
      intensity: exercise.intensity,
      notes: exercise.notes
    }));
  }
}
