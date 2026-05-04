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
import { AssignNutritionPlanDto } from "./dto/assign-nutrition-plan.dto";
import { CreateNutritionPlanDto } from "./dto/create-nutrition-plan.dto";
import { TrackNutritionDto } from "./dto/track-nutrition.dto";
import { NutritionService } from "./nutrition.service";

@Controller()
export class NutritionController {
  constructor(private readonly nutritionService: NutritionService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COACH)
  @Post("nutrition")
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() payload: CreateNutritionPlanDto
  ) {
    return {
      data: await this.nutritionService.create(user.userId, payload)
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.COACH)
  @Post("nutrition/:id/assign")
  async assignPlan(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() payload: AssignNutritionPlanDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.nutritionService.assignPlan(id, payload.playerId, user)
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get("players/:id/nutrition")
  async getPlayerNutrition(
    @Param("id", new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.nutritionService.getPlayerNutrition(id, user)
    };
  }

  @UseGuards(JwtAuthGuard)
  @Post("nutrition/track")
  async trackNutrition(
    @Body() payload: TrackNutritionDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.nutritionService.trackNutrition(payload, user)
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get("players/:id/nutrition/adherence")
  async getPlayerAdherence(
    @Param("id", new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.nutritionService.getPlayerAdherence(id, user)
    };
  }
}
