import { Prisma } from "@prisma/client";

import { publicUserSelect } from "../users/users.select";

export const planDetailInclude = Prisma.validator<Prisma.PlanInclude>()({
  createdBy: {
    select: publicUserSelect
  },
  assignedPlayers: {
    select: publicUserSelect
  },
  months: {
    orderBy: {
      order: "asc"
    },
    include: {
      weeks: {
        orderBy: {
          order: "asc"
        },
        include: {
          days: {
            orderBy: {
              order: "asc"
            },
            include: {
              exercises: {
                orderBy: {
                  order: "asc"
                }
              }
            }
          }
        }
      }
    }
  }
});
