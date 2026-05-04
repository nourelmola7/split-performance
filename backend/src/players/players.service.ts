import { Injectable } from "@nestjs/common";
import { Prisma, Role } from "@prisma/client";

import { PrismaService } from "../common/prisma/prisma.service";
import type { AuthenticatedUser } from "../auth/interfaces/authenticated-user.interface";
import { publicUserSelect } from "../users/users.select";
import { GetPlayersQueryDto } from "./dto/get-players-query.dto";

const playerDirectorySelect = Prisma.validator<Prisma.UserSelect>()({
  id: publicUserSelect.id,
  name: publicUserSelect.name,
  username: publicUserSelect.username
});

@Injectable()
export class PlayersService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: GetPlayersQueryDto, user: AuthenticatedUser) {
    const search = query.search?.trim();

    return this.prisma.user.findMany({
      where: {
        role: Role.PLAYER,
        ...(user.role === Role.COACH
          ? {
              playerProfile: {
                coach: {
                  userId: user.userId
                }
              }
            }
          : {}),
        ...(search
          ? {
              OR: [
                {
                  name: {
                    contains: search,
                    mode: "insensitive"
                  }
                },
                {
                  username: {
                    contains: search,
                    mode: "insensitive"
                  }
                }
              ]
            }
          : {})
      },
      select: playerDirectorySelect,
      orderBy: [{ name: "asc" }, { username: "asc" }]
    });
  }
}
