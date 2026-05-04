import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { Role } from "@prisma/client";

import type { AuthenticatedUser } from "../auth/interfaces/authenticated-user.interface";
import { PrismaService } from "../common/prisma/prisma.service";

type DailyNutritionAnalytics = {
  date: string;
  completedMeals: number;
  totalMeals: number;
  adherencePercentage: number;
};

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardAnalytics() {
    const totalPlayers = await this.prisma.user.count({
      where: {
        role: Role.PLAYER
      }
    });
    const totalRevenueAgg = await this.prisma.payment.aggregate({
      _sum: {
        amount: true
      }
    });
    const activePlayerIds = await this.getRecentlyActivePlayerIds(30);
    const latestBalances = await this.getLatestRemainingBalancesByPlayer();

    const activePlayers = activePlayerIds.size;
    const inactivePlayers = Math.max(totalPlayers - activePlayers, 0);
    const unpaidPlayers = Array.from(latestBalances.values()).filter(
      (remainingAmount) => remainingAmount > 0
    ).length;

    return {
      totalPlayers,
      activePlayers,
      inactivePlayers,
      totalRevenue: Number(totalRevenueAgg._sum.amount ?? 0),
      unpaidPlayers
    };
  }

  async getPlayerAnalytics(playerId: string, user: AuthenticatedUser) {
    const player = await this.prisma.user.findUnique({
      where: {
        id: playerId
      },
      select: {
        id: true,
        name: true,
        username: true,
        role: true,
        assignedPlanId: true,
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

    if (!player || player.role !== Role.PLAYER) {
      throw new NotFoundException("Player not found");
    }

    if (user.role === Role.PLAYER && user.userId !== playerId) {
      throw new ForbiddenException("Players can only view their own analytics");
    }

    if (user.role === Role.COACH && player.playerProfile?.coach?.userId !== user.userId) {
      throw new ForbiddenException("Coaches can only view analytics for their assigned players");
    }

    const readinessAgg = await this.prisma.preWorkoutCheck.aggregate({
      where: {
        playerId
      },
      _avg: {
        sleepQuality: true,
        nutrition: true,
        mood: true,
        energy: true
      },
      _count: {
        _all: true
      }
    });
    const progress = await this.getPlayerProgress(playerId);
    const completion = await this.getPlayerWorkoutCompletion(player.assignedPlanId, playerId);

    const readinessValues = [
      readinessAgg._avg.sleepQuality,
      readinessAgg._avg.nutrition,
      readinessAgg._avg.mood,
      readinessAgg._avg.energy
    ].filter((value): value is number => value !== null);

    const averageReadinessScore =
      readinessValues.length === 0
        ? 0
        : Number(
            (
              readinessValues.reduce((sum, value) => sum + value, 0) /
              readinessValues.length
            ).toFixed(2)
          );

    return {
      player: {
        id: player.id,
        name: player.name,
        username: player.username
      },
      workoutCompletion: completion,
      averageReadinessScore,
      readinessEntries: readinessAgg._count._all,
      progress
    };
  }

  async getWorkoutAnalytics() {
    const totalSessions = await this.prisma.workoutSession.count();
    const assignedPlayers = await this.prisma.user.findMany({
      where: {
        role: Role.PLAYER,
        assignedPlanId: {
          not: null
        }
      },
      select: {
        id: true,
        assignedPlanId: true
      }
    });
    const workoutSessions = await this.prisma.workoutSession.findMany({
      select: {
        playerId: true,
        dayId: true
      }
    });

    const planDayCounts = await this.getPlanDayCounts(
      assignedPlayers
        .map((player) => player.assignedPlanId)
        .filter((planId): planId is string => !!planId)
    );

    const totalExpectedSessions = assignedPlayers.reduce(
      (sum, player) => sum + (player.assignedPlanId ? planDayCounts.get(player.assignedPlanId) ?? 0 : 0),
      0
    );

    const completedScheduledSessions = new Set(
      workoutSessions.map((session) => `${session.playerId}:${session.dayId}`)
    ).size;

    const missedSessions = Math.max(totalExpectedSessions - completedScheduledSessions, 0);
    const completionRate =
      totalExpectedSessions === 0
        ? 0
        : Number(((completedScheduledSessions / totalExpectedSessions) * 100).toFixed(2));

    return {
      totalSessions,
      missedSessions,
      completionRate,
      scheduledSessions: totalExpectedSessions,
      completedScheduledSessions
    };
  }

  async getNutritionAnalytics() {
    const fiftySixDaysAgo = this.getUtcStartOfDay(new Date(), 55);

    const trackings = await this.prisma.nutritionTracking.findMany({
      where: {
        createdAt: {
          gte: fiftySixDaysAgo
        }
      },
      orderBy: {
        createdAt: "asc"
      },
      include: {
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

    const dailyAnalytics = this.buildDailyNutritionAnalytics(trackings);
    const daily = dailyAnalytics.slice(-7);
    const weekly = this.buildWeeklyNutritionAnalytics(dailyAnalytics);

    const overallCompletedMeals = dailyAnalytics.reduce(
      (sum, day) => sum + day.completedMeals,
      0
    );
    const overallTotalMeals = dailyAnalytics.reduce((sum, day) => sum + day.totalMeals, 0);

    return {
      adherencePercentage:
        overallTotalMeals === 0
          ? 0
          : Number(((overallCompletedMeals / overallTotalMeals) * 100).toFixed(2)),
      daily,
      weekly
    };
  }

  async getPaymentAnalytics() {
    const payments = await this.prisma.payment.findMany({
      orderBy: {
        createdAt: "asc"
      },
      select: {
        amount: true,
        createdAt: true
      }
    });
    const totalRevenueAgg = await this.prisma.payment.aggregate({
      _sum: {
        amount: true
      }
    });
    const latestBalances = await this.getLatestRemainingBalancesByPlayer();

    const monthlyRevenueMap = new Map<string, number>();

    for (const payment of payments) {
      const month = payment.createdAt.toISOString().slice(0, 7);
      monthlyRevenueMap.set(
        month,
        Number(((monthlyRevenueMap.get(month) ?? 0) + Number(payment.amount)).toFixed(2))
      );
    }

    const outstandingBalances = Array.from(latestBalances.values()).reduce((sum, value) => {
      if (value <= 0) {
        return sum;
      }

      return sum + value;
    }, 0);

    return {
      totalRevenue: Number(totalRevenueAgg._sum.amount ?? 0),
      monthlyRevenue: Array.from(monthlyRevenueMap.entries()).map(([month, amount]) => ({
        month,
        amount
      })),
      outstandingBalances: Number(outstandingBalances.toFixed(2)),
      unpaidPlayers: Array.from(latestBalances.values()).filter((value) => value > 0).length
    };
  }

  private async getRecentlyActivePlayerIds(windowInDays: number) {
    const threshold = this.getUtcStartOfDay(new Date(), windowInDays - 1);

    const workoutPlayers = await this.prisma.workoutSession.findMany({
      where: {
        createdAt: {
          gte: threshold
        }
      },
      select: {
        playerId: true
      }
    });
    const readinessPlayers = await this.prisma.preWorkoutCheck.findMany({
      where: {
        createdAt: {
          gte: threshold
        }
      },
      select: {
        playerId: true
      }
    });
    const nutritionPlayers = await this.prisma.nutritionTracking.findMany({
      where: {
        createdAt: {
          gte: threshold
        }
      },
      select: {
        playerId: true
      }
    });

    return new Set(
      [...workoutPlayers, ...readinessPlayers, ...nutritionPlayers].map((entry) => entry.playerId)
    );
  }

  private async getLatestRemainingBalancesByPlayer() {
    const payments = await this.prisma.payment.findMany({
      orderBy: {
        createdAt: "desc"
      },
      select: {
        playerId: true,
        remainingAmount: true
      }
    });

    const balances = new Map<string, number>();

    for (const payment of payments) {
      if (!balances.has(payment.playerId)) {
        balances.set(payment.playerId, Number(payment.remainingAmount));
      }
    }

    return balances;
  }

  private async getPlayerWorkoutCompletion(assignedPlanId: string | null, playerId: string) {
    if (!assignedPlanId) {
      return {
        totalDays: 0,
        completedDays: 0,
        workoutCompletionPercentage: 0
      };
    }

    const planDayCounts = await this.getPlanDayCounts([assignedPlanId]);
    const completedSessions = await this.prisma.workoutSession.findMany({
      where: {
        playerId,
        planId: assignedPlanId
      },
      select: {
        dayId: true
      }
    });

    const totalDays = planDayCounts.get(assignedPlanId) ?? 0;
    const completedDays = new Set(completedSessions.map((session) => session.dayId)).size;

    return {
      totalDays,
      completedDays,
      workoutCompletionPercentage:
        totalDays === 0 ? 0 : Number(((completedDays / totalDays) * 100).toFixed(2))
    };
  }

  private async getPlanDayCounts(planIds: string[]) {
    if (planIds.length === 0) {
      return new Map<string, number>();
    }

    const uniquePlanIds = Array.from(new Set(planIds));
    const plans = await this.prisma.plan.findMany({
      where: {
        id: {
          in: uniquePlanIds
        }
      },
      select: {
        id: true,
        months: {
          select: {
            weeks: {
              select: {
                days: {
                  select: {
                    id: true
                  }
                }
              }
            }
          }
        }
      }
    });

    return new Map(
      plans.map((plan) => [
        plan.id,
        plan.months.reduce(
          (monthSum, month) =>
            monthSum +
            month.weeks.reduce((weekSum, week) => weekSum + week.days.length, 0),
          0
        )
      ])
    );
  }

  private async getPlayerProgress(playerId: string) {
    const workoutExercises = await this.prisma.workoutExercise.findMany({
      where: {
        session: {
          playerId
        }
      },
      orderBy: {
        createdAt: "asc"
      },
      include: {
        exercise: {
          select: {
            id: true,
            name: true
          }
        },
        session: {
          select: {
            id: true,
            createdAt: true,
            dayId: true,
            planId: true
          }
        }
      }
    });

    const progressByExercise = new Map<
      string,
      {
        exerciseId: string;
        exerciseName: string;
        history: {
          sessionId: string;
          planId: string;
          dayId: string;
          date: string;
          weight: number | null;
          reps: number | null;
          notes: string | null;
        }[];
      }
    >();

    for (const workoutExercise of workoutExercises) {
      if (!progressByExercise.has(workoutExercise.exerciseId)) {
        progressByExercise.set(workoutExercise.exerciseId, {
          exerciseId: workoutExercise.exerciseId,
          exerciseName: workoutExercise.exercise.name,
          history: []
        });
      }

      progressByExercise.get(workoutExercise.exerciseId)?.history.push({
        sessionId: workoutExercise.sessionId,
        planId: workoutExercise.session.planId,
        dayId: workoutExercise.session.dayId,
        date: workoutExercise.session.createdAt.toISOString(),
        weight: workoutExercise.weight,
        reps: workoutExercise.reps,
        notes: workoutExercise.notes
      });
    }

    return Array.from(progressByExercise.values());
  }

  private buildDailyNutritionAnalytics(
    trackings: {
      playerId: string;
      mealId: string;
      dayId: string;
      status: "DONE" | "SKIPPED";
      createdAt: Date;
      day: {
        id: string;
        meals: {
          id: string;
        }[];
      };
    }[]
  ) {
    const byDate = new Map<
      string,
      Map<
        string,
        {
          playerId: string;
          dayId: string;
          mealId: string;
          status: "DONE" | "SKIPPED";
          totalMealsForDay: number;
        }
      >
    >();

    for (const tracking of trackings) {
      const date = tracking.createdAt.toISOString().slice(0, 10);

      if (!byDate.has(date)) {
        byDate.set(date, new Map());
      }

      byDate.get(date)?.set(`${tracking.playerId}:${tracking.mealId}`, {
        playerId: tracking.playerId,
        dayId: tracking.dayId,
        mealId: tracking.mealId,
        status: tracking.status,
        totalMealsForDay: tracking.day.meals.length
      });
    }

    return Array.from(byDate.entries())
      .sort(([left], [right]) => left.localeCompare(right))
      .map(([date, latestStatuses]) => {
        const uniquePlayerDays = new Map<string, number>();

        for (const status of latestStatuses.values()) {
          uniquePlayerDays.set(
            `${status.playerId}:${status.dayId}`,
            status.totalMealsForDay
          );
        }

        const totalMeals = Array.from(uniquePlayerDays.values()).reduce(
          (sum, count) => sum + count,
          0
        );
        const completedMeals = Array.from(latestStatuses.values()).filter(
          (status) => status.status === "DONE"
        ).length;

        return {
          date,
          completedMeals,
          totalMeals,
          adherencePercentage:
            totalMeals === 0 ? 0 : Number(((completedMeals / totalMeals) * 100).toFixed(2))
        };
      });
  }

  private buildWeeklyNutritionAnalytics(dailyAnalytics: DailyNutritionAnalytics[]) {
    const weeklyMap = new Map<
      string,
      {
        completedMeals: number;
        totalMeals: number;
      }
    >();

    for (const day of dailyAnalytics) {
      const weekStart = this.getWeekStart(day.date);

      if (!weeklyMap.has(weekStart)) {
        weeklyMap.set(weekStart, {
          completedMeals: 0,
          totalMeals: 0
        });
      }

      const week = weeklyMap.get(weekStart);

      if (!week) {
        continue;
      }

      week.completedMeals += day.completedMeals;
      week.totalMeals += day.totalMeals;
    }

    return Array.from(weeklyMap.entries()).map(([weekStart, values]) => ({
      weekStart,
      completedMeals: values.completedMeals,
      totalMeals: values.totalMeals,
      adherencePercentage:
        values.totalMeals === 0
          ? 0
          : Number(((values.completedMeals / values.totalMeals) * 100).toFixed(2))
    }));
  }

  private getUtcStartOfDay(reference: Date, daysAgo: number) {
    const date = new Date(reference);
    date.setUTCHours(0, 0, 0, 0);
    date.setUTCDate(date.getUTCDate() - daysAgo);
    return date;
  }

  private getWeekStart(dateString: string) {
    const date = new Date(`${dateString}T00:00:00.000Z`);
    const day = date.getUTCDay();
    const distanceToMonday = day === 0 ? 6 : day - 1;
    date.setUTCDate(date.getUTCDate() - distanceToMonday);
    return date.toISOString().slice(0, 10);
  }
}
