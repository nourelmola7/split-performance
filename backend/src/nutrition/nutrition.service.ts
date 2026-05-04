import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { NutritionTrackingStatus, Prisma, Role } from "@prisma/client";

import type { AuthenticatedUser } from "../auth/interfaces/authenticated-user.interface";
import { PrismaService } from "../common/prisma/prisma.service";
import { publicUserSelect } from "../users/users.select";
import { CreateFoodItemDto } from "./dto/create-food-item.dto";
import { CreateMealDto } from "./dto/create-meal.dto";
import { CreateNutritionDayDto } from "./dto/create-nutrition-day.dto";
import { CreateNutritionPlanDto } from "./dto/create-nutrition-plan.dto";
import { TrackNutritionDto } from "./dto/track-nutrition.dto";
import { nutritionPlanInclude } from "./nutrition.select";

@Injectable()
export class NutritionService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createdById: string, payload: CreateNutritionPlanDto) {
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
      throw new ForbiddenException("Only admins and coaches can create nutrition plans");
    }

    return this.prisma.nutritionPlan.create({
      data: {
        name: payload.name,
        isTemplate: payload.isTemplate,
        createdBy: {
          connect: {
            id: createdById
          }
        },
        days: {
          create: this.buildDaysCreateInput(payload.days)
        }
      },
      include: nutritionPlanInclude
    });
  }

  async assignPlan(planId: string, playerId: string, user: AuthenticatedUser) {
    const [plan, player] = await Promise.all([
      this.prisma.nutritionPlan.findUnique({
        where: {
          id: planId
        },
        select: {
          createdById: true,
          id: true
        }
      }),
      this.prisma.user.findUnique({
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
      })
    ]);

    if (!plan) {
      throw new NotFoundException("Nutrition plan not found");
    }

    if (user.role === Role.COACH && plan.createdById !== user.userId) {
      throw new ForbiddenException("Coaches can only assign their own nutrition plans");
    }

    if (!player) {
      throw new NotFoundException("Player not found");
    }

    if (player.role !== Role.PLAYER) {
      throw new BadRequestException("Nutrition plans can only be assigned to players");
    }

    if (user.role === Role.COACH && player.playerProfile?.coach?.userId !== user.userId) {
      throw new ForbiddenException("Coaches can only assign nutrition plans to their assigned players");
    }

    await this.prisma.user.update({
      where: {
        id: playerId
      },
      data: {
        assignedNutritionPlan: {
          connect: {
            id: planId
          }
        }
      }
    });

    return this.prisma.nutritionPlan.findUnique({
      where: {
        id: planId
      },
      include: nutritionPlanInclude
    });
  }

  async getPlayerNutrition(playerId: string, user: AuthenticatedUser) {
    await this.assertCanViewPlayerNutrition(playerId, user);

    const player = await this.prisma.user.findUnique({
      where: {
        id: playerId
      },
      select: {
        ...publicUserSelect,
        assignedNutritionPlan: {
          include: nutritionPlanInclude
        }
      }
    });

    if (!player) {
      throw new NotFoundException("Player not found");
    }

    if (player.role !== Role.PLAYER) {
      throw new BadRequestException("Requested user is not a player");
    }

    return player.assignedNutritionPlan;
  }

  async trackNutrition(payload: TrackNutritionDto, user: AuthenticatedUser) {
    this.assertCanTrackNutrition(payload.playerId, user);

    const [player, day, meal] = await Promise.all([
      this.prisma.user.findUnique({
        where: {
          id: payload.playerId
        },
        select: {
          id: true,
          role: true,
          assignedNutritionPlanId: true
        }
      }),
      this.prisma.nutritionDay.findUnique({
        where: {
          id: payload.dayId
        },
        select: {
          id: true,
          planId: true,
          meals: {
            select: {
              id: true
            }
          }
        }
      }),
      this.prisma.meal.findUnique({
        where: {
          id: payload.mealId
        },
        select: {
          id: true,
          dayId: true
        }
      })
    ]);

    if (!player || player.role !== Role.PLAYER) {
      throw new BadRequestException("Nutrition tracking requires a valid player");
    }

    if (!day) {
      throw new NotFoundException("Nutrition day not found");
    }

    if (!meal) {
      throw new NotFoundException("Meal not found");
    }

    if (meal.dayId !== payload.dayId) {
      throw new BadRequestException("The supplied meal does not belong to the supplied day");
    }

    if (player.assignedNutritionPlanId && player.assignedNutritionPlanId !== day.planId) {
      throw new BadRequestException("The supplied day does not belong to the player's assigned plan");
    }

    return this.prisma.nutritionTracking.create({
      data: {
        player: {
          connect: {
            id: payload.playerId
          }
        },
        day: {
          connect: {
            id: payload.dayId
          }
        },
        meal: {
          connect: {
            id: payload.mealId
          }
        },
        status: payload.status
      },
      include: {
        meal: {
          select: {
            id: true,
            mealName: true
          }
        },
        day: {
          select: {
            id: true,
            order: true
          }
        }
      }
    });
  }

  async getPlayerAdherence(playerId: string, user: AuthenticatedUser) {
    await this.assertCanViewPlayerNutrition(playerId, user);

    const player = await this.prisma.user.findUnique({
      where: {
        id: playerId
      },
      select: {
        id: true,
        role: true,
        assignedNutritionPlanId: true
      }
    });

    if (!player) {
      throw new NotFoundException("Player not found");
    }

    if (player.role !== Role.PLAYER) {
      throw new BadRequestException("Requested user is not a player");
    }

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setUTCHours(0, 0, 0, 0);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 6);

    const trackings = await this.prisma.nutritionTracking.findMany({
      where: {
        playerId,
        createdAt: {
          gte: sevenDaysAgo
        }
      },
      orderBy: {
        createdAt: "asc"
      },
      include: {
        meal: {
          select: {
            id: true,
            dayId: true
          }
        },
        day: {
          select: {
            id: true,
            meals: {
              select: {
                id: true
              }
            }
          }
        }
      }
    });

    type LatestStatus = {
      mealId: string;
      dayId: string;
      status: NutritionTrackingStatus;
    };

    const byDate = new Map<string, Map<string, LatestStatus>>();
    const dayMealCounts = new Map<string, number>();

    for (const tracking of trackings) {
      const dateKey = tracking.createdAt.toISOString().slice(0, 10);

      if (!byDate.has(dateKey)) {
        byDate.set(dateKey, new Map());
      }

      byDate.get(dateKey)?.set(tracking.mealId, {
        mealId: tracking.mealId,
        dayId: tracking.dayId,
        status: tracking.status
      });

      if (!dayMealCounts.has(tracking.dayId)) {
        dayMealCounts.set(tracking.dayId, tracking.day.meals.length);
      }
    }

    const dailyCompletion = Array.from(byDate.entries())
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([date, mealStatuses]) => {
        const uniqueDayIds = new Set(Array.from(mealStatuses.values()).map((entry) => entry.dayId));
        const totalMeals = Array.from(uniqueDayIds).reduce(
          (sum, dayId) => sum + (dayMealCounts.get(dayId) ?? 0),
          0
        );
        const completedMeals = Array.from(mealStatuses.values()).filter(
          (entry) => entry.status === NutritionTrackingStatus.DONE
        ).length;
        const skippedMeals = Array.from(mealStatuses.values()).filter(
          (entry) => entry.status === NutritionTrackingStatus.SKIPPED
        ).length;

        return {
          date,
          completedMeals,
          skippedMeals,
          totalMeals,
          completionPercentage:
            totalMeals === 0 ? 0 : Number(((completedMeals / totalMeals) * 100).toFixed(2))
        };
      });

    const weeklyCompletedMeals = dailyCompletion.reduce(
      (sum, day) => sum + day.completedMeals,
      0
    );
    const weeklyTotalMeals = dailyCompletion.reduce((sum, day) => sum + day.totalMeals, 0);

    return {
      dailyCompletion,
      weeklyAdherence: {
        completionPercentage:
          weeklyTotalMeals === 0
            ? 0
            : Number(((weeklyCompletedMeals / weeklyTotalMeals) * 100).toFixed(2)),
        completedMeals: weeklyCompletedMeals,
        totalMeals: weeklyTotalMeals,
        windowStart: sevenDaysAgo.toISOString().slice(0, 10),
        windowEnd: new Date().toISOString().slice(0, 10)
      }
    };
  }

  private async assertCanViewPlayerNutrition(playerId: string, user: AuthenticatedUser) {
    if (user.role === Role.PLAYER && user.userId !== playerId) {
      throw new ForbiddenException("Players can only view their own nutrition data");
    }

    if (user.role === Role.ADMIN || user.role === Role.PLAYER) {
      return;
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

      if (assignedPlayer) {
        return;
      }
    }

    throw new ForbiddenException("You do not have access to this nutrition data");
  }

  private assertCanTrackNutrition(playerId: string, user: AuthenticatedUser) {
    if (user.role !== Role.PLAYER || user.userId !== playerId) {
      throw new ForbiddenException("Players can only track their own nutrition data");
    }
  }

  private buildDaysCreateInput(days?: CreateNutritionDayDto[]): Prisma.NutritionDayCreateWithoutPlanInput[] {
    return (days ?? []).map((day, dayIndex) => ({
      order: day.order ?? dayIndex + 1,
      meals: {
        create: this.buildMealsCreateInput(day.meals)
      }
    }));
  }

  private buildMealsCreateInput(meals?: CreateMealDto[]): Prisma.MealCreateWithoutDayInput[] {
    return (meals ?? []).map((meal, mealIndex) => ({
      order: meal.order ?? mealIndex + 1,
      mealName: meal.mealName,
      foodItems: {
        create: this.buildFoodItemsCreateInput(meal.foodItems)
      }
    }));
  }

  private buildFoodItemsCreateInput(
    foodItems?: CreateFoodItemDto[]
  ): Prisma.FoodItemCreateWithoutMealInput[] {
    return (foodItems ?? []).map((foodItem, foodItemIndex) => ({
      order: foodItem.order ?? foodItemIndex + 1,
      foodName: foodItem.foodName,
      quantity: foodItem.quantity,
      calories: foodItem.calories,
      protein: foodItem.protein,
      carbs: foodItem.carbs,
      fats: foodItem.fats,
      notes: foodItem.notes
    }));
  }
}
