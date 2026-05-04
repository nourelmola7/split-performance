import { Prisma } from "@prisma/client";

export const publicUserSelect = Prisma.validator<Prisma.UserSelect>()({
  id: true,
  name: true,
  username: true,
  role: true,
  createdAt: true
});

export const adminUserSelect = Prisma.validator<Prisma.UserSelect>()({
  id: true,
  name: true,
  username: true,
  role: true,
  createdAt: true,
  playerProfile: {
    select: {
      id: true,
      service: true,
      age: true,
      sportType: true,
      nearestCompetition: true,
      injuryNotes: true,
      bio: true,
      status: true,
      coach: {
        select: {
          id: true,
          user: {
            select: {
              id: true,
              name: true,
              username: true
            }
          }
        }
      }
    }
  },
  coachProfile: {
    select: {
      id: true,
      players: {
        select: {
          id: true
        }
      }
    }
  },
  subscription: {
    select: {
      id: true,
      type: true,
      totalSessions: true,
      totalMonths: true,
      nextRenewalDate: true,
      status: true,
      createdAt: true,
      updatedAt: true
    }
  },
  payments: {
    orderBy: {
      createdAt: "desc"
    },
    take: 1,
    select: {
      id: true,
      amount: true,
      type: true,
      remainingAmount: true,
      invoiceId: true,
      notes: true,
      createdAt: true
    }
  }
});
