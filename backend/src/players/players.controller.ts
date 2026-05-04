import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";

import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import type { AuthenticatedUser } from "../auth/interfaces/authenticated-user.interface";
import { GetPlayersQueryDto } from "./dto/get-players-query.dto";
import { PlayersService } from "./players.service";

@Controller("players")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN, Role.COACH)
export class PlayersController {
  constructor(private readonly playersService: PlayersService) {}

  @Get()
  async findAll(
    @Query() query: GetPlayersQueryDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.playersService.findAll(query, user)
    };
  }
}
