import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import { Role } from "@prisma/client";

import type { AuthenticatedUser } from "../auth/interfaces/authenticated-user.interface";
import { PrismaService } from "../common/prisma/prisma.service";
import { CreatePreWorkoutCheckDto } from "./dto/create-pre-workout-check.dto";
import { SubmitWorkoutDto } from "./dto/submit-workout.dto";
import { workoutSessionInclude } from "./workouts.select";

@Injectable()
export class WorkoutsService {
  constructor(private readonly prisma: PrismaService) {}

  async submitWorkout(payload: SubmitWorkoutDto, user: AuthenticatedUser) {
    await this.assertCanAccessPlayer(payload.playerId, user, true);

    const [player, plan, day] = await Promise.all([
      this.prisma.user.findUnique({
        where: {
          id: payload.playerId
        },
        select: {
          id: true,
          role: true,
          assignedPlanId: true
        }
      }),
      this.prisma.plan.findUnique({
        where: {
          id: payload.planId
        },
        select: {
          id: true
        }
      }),
      this.prisma.planDay.findUnique({
        where: {
          id: payload.dayId
        },
        select: {
          id: true,
          exercises: {
            select: {
              id: true
            }
          },
          week: {
            select: {
              month: {
                select: {
                  planId: true
                }
              }
            }
          }
        }
      })
    ]);

    if (!player || player.role !== Role.PLAYER) {
      throw new BadRequestException("Workout submissions require a valid player");
    }

    if (!plan) {
      throw new NotFoundException("Plan not found");
    }

    if (!day) {
      throw new NotFoundException("Plan day not found");
    }

    if (day.week.month.planId !== payload.planId) {
      throw new BadRequestException("The supplied day does not belong to the supplied plan");
    }

    if (player.assignedPlanId && player.assignedPlanId !== payload.planId) {
      throw new BadRequestException("The supplied plan is not currently assigned to this player");
    }

    const allowedExerciseIds = new Set(day.exercises.map((exercise) => exercise.id));

    for (const submittedExercise of payload.exercises) {
      if (!allowedExerciseIds.has(submittedExercise.exerciseId)) {
        throw new BadRequestException("Workout contains an exercise that does not belong to the day");
      }
    }

    return this.prisma.workoutSession.create({
      data: {
        player: {
          connect: {
            id: payload.playerId
          }
        },
        plan: {
          connect: {
            id: payload.planId
          }
        },
        day: {
          connect: {
            id: payload.dayId
          }
        },
        exercises: {
          create: payload.exercises.map((exercise) => ({
            exercise: {
              connect: {
                id: exercise.exerciseId
              }
            },
            weight: exercise.weight,
            reps: exercise.reps,
            notes: exercise.notes
          }))
        }
      },
      include: workoutSessionInclude
    });
  }

  createPreWorkoutCheck(payload: CreatePreWorkoutCheckDto, user: AuthenticatedUser) {
    if (user.role !== Role.PLAYER) {
      throw new ForbiddenException("Only players can submit pre-workout checks");
    }

    return this.prisma.preWorkoutCheck.create({
      data: {
        player: {
          connect: {
            id: user.userId
          }
        },
        sleepQuality: payload.sleepQuality,
        nutrition: payload.nutrition,
        mood: payload.mood,
        energy: payload.energy,
        notes: payload.notes
      }
    });
  }

  async getPlayerWorkoutHistory(playerId: string, user: AuthenticatedUser) {
    await this.assertCanAccessPlayer(playerId, user, false);

    const workouts = await this.prisma.workoutSession.findMany({
      where: {
        playerId
      },
      include: workoutSessionInclude,
      orderBy: {
        createdAt: "desc"
      }
    });

    const groupedHistory = new Map<
      string,
      {
        date: string;
        sessions: typeof workouts;
      }
    >();

    for (const workout of workouts) {
      const date = workout.createdAt.toISOString().slice(0, 10);

      if (!groupedHistory.has(date)) {
        groupedHistory.set(date, {
          date,
          sessions: []
        });
      }

      groupedHistory.get(date)?.sessions.push(workout);
    }

    return Array.from(groupedHistory.values());
  }

  async getPlayerProgress(playerId: string, user: AuthenticatedUser) {
    await this.assertCanAccessPlayer(playerId, user, false);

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

    const progressMap = new Map<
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
      const existingHistory = progressMap.get(workoutExercise.exerciseId);
      const entry = {
        sessionId: workoutExercise.sessionId,
        planId: workoutExercise.session.planId,
        dayId: workoutExercise.session.dayId,
        date: workoutExercise.session.createdAt.toISOString(),
        weight: workoutExercise.weight,
        reps: workoutExercise.reps,
        notes: workoutExercise.notes
      };

      if (!existingHistory) {
        progressMap.set(workoutExercise.exerciseId, {
          exerciseId: workoutExercise.exerciseId,
          exerciseName: workoutExercise.exercise.name,
          history: [entry]
        });
        continue;
      }

      existingHistory.history.push(entry);
    }

    return Array.from(progressMap.values());
  }

  private async assertCanAccessPlayer(
    playerId: string,
    user: AuthenticatedUser,
    allowAdminCoachWrite: boolean
  ) {
    if (user.role === Role.PLAYER && user.userId !== playerId) {
      throw new ForbiddenException("Players can only access their own workout data");
    }

    if (
      !allowAdminCoachWrite &&
      (user.role === Role.ADMIN || user.role === Role.PLAYER)
    ) {
      return;
    }

    if (
      allowAdminCoachWrite &&
      (user.role === Role.ADMIN || user.role === Role.PLAYER)
    ) {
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

    throw new ForbiddenException("You do not have access to this workout data");
  }
}
