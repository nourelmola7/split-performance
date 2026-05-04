import { Injectable } from "@nestjs/common";
import { Prisma, Role } from "@prisma/client";

import { PrismaService } from "../common/prisma/prisma.service";
import { GetActivityQueryDto } from "./dto/get-activity-query.dto";

const activitySessionInclude = {
  user: {
    select: {
      id: true,
      name: true,
      role: true
    }
  }
} satisfies Prisma.ActivitySessionInclude;

type ActivitySessionRecord = Prisma.ActivitySessionGetPayload<{
  include: typeof activitySessionInclude;
}>;

@Injectable()
export class ActivityService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: GetActivityQueryDto) {
    const sessions = await this.prisma.activitySession.findMany({
      where: {
        user: query.role
          ? {
              role: query.role
            }
          : undefined,
        logoutAt:
          query.status === "ONLINE"
            ? null
            : query.status === "OFFLINE"
              ? {
                  not: null
                }
              : undefined
      },
      include: activitySessionInclude,
      orderBy: {
        loginAt: "desc"
      }
    });

    return sessions.map((session) => this.serializeSession(session));
  }

  private serializeSession(session: ActivitySessionRecord) {
    return {
      id: session.id,
      userId: session.user.id,
      userName: session.user.name,
      role: this.mapRole(session.user.role),
      loginTime: session.loginAt.toISOString(),
      logoutTime: session.logoutAt?.toISOString() ?? null,
      status: session.logoutAt ? "OFFLINE" : "ONLINE"
    };
  }

  private mapRole(role: Role) {
    if (role === Role.ADMIN) {
      return "Admin";
    }

    if (role === Role.COACH) {
      return "Coach";
    }

    return "Player";
  }
}
