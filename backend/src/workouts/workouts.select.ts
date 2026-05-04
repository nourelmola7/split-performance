import { Prisma } from "@prisma/client";

import { publicUserSelect } from "../users/users.select";

export const workoutSessionInclude = Prisma.validator<Prisma.WorkoutSessionInclude>()({
  player: {
    select: publicUserSelect
  },
  plan: {
    select: {
      id: true,
      name: true,
      isTemplate: true,
      createdAt: true
    }
  },
  day: {
    select: {
      id: true,
      order: true,
      week: {
        select: {
          id: true,
          order: true,
          month: {
            select: {
              id: true,
              order: true
            }
          }
        }
      }
    }
  },
  exercises: {
    orderBy: {
      createdAt: "asc"
    },
    include: {
      exercise: {
        select: {
          id: true,
          name: true,
          sets: true,
          reps: true,
          time: true,
          rest: true,
          intensity: true,
          notes: true
        }
      }
    }
  }
});
