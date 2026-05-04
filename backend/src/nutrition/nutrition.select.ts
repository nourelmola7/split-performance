import { Prisma } from "@prisma/client";

import { publicUserSelect } from "../users/users.select";

export const nutritionPlanInclude = Prisma.validator<Prisma.NutritionPlanInclude>()({
  createdBy: {
    select: publicUserSelect
  },
  assignedPlayers: {
    select: publicUserSelect
  },
  days: {
    orderBy: {
      order: "asc"
    },
    include: {
      meals: {
        orderBy: {
          order: "asc"
        },
        include: {
          foodItems: {
            orderBy: {
              order: "asc"
            }
          }
        }
      }
    }
  }
});
