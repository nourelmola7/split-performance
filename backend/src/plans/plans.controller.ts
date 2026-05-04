import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards
} from "@nestjs/common";
import { Role } from "@prisma/client";

import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import type { AuthenticatedUser } from "../auth/interfaces/authenticated-user.interface";
import { AssignPlanDto } from "./dto/assign-plan.dto";
import { CreatePlanDto } from "./dto/create-plan.dto";
import { PlansService } from "./plans.service";

@Controller()
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COACH)
  @Get("plans")
  async findAll(@CurrentUser() user: AuthenticatedUser) {
    return {
      data: await this.plansService.findAll(user)
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COACH)
  @Post("plans")
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() payload: CreatePlanDto
  ) {
    return {
      data: await this.plansService.create(user.userId, payload)
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COACH)
  @Post("plans/:id/assign")
  async assignPlan(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() payload: AssignPlanDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.plansService.assignPlan(id, payload.playerId, user)
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get("players/:id/plan")
  async getPlayerPlan(
    @Param("id", new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.plansService.getPlayerPlan(id, user)
    };
  }
}
