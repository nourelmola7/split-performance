import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  UseGuards
} from "@nestjs/common";
import { Role } from "@prisma/client";

import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import type { AuthenticatedUser } from "../auth/interfaces/authenticated-user.interface";
import { AnalyticsService } from "./analytics.service";

@Controller("analytics")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Roles(Role.ADMIN)
  @Get("dashboard")
  async getDashboardAnalytics() {
    return {
      data: await this.analyticsService.getDashboardAnalytics()
    };
  }

  @Roles(Role.ADMIN, Role.COACH, Role.PLAYER)
  @Get("player/:id")
  async getPlayerAnalytics(
    @Param("id", new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.analyticsService.getPlayerAnalytics(id, user)
    };
  }

  @Roles(Role.ADMIN)
  @Get("workouts")
  async getWorkoutAnalytics() {
    return {
      data: await this.analyticsService.getWorkoutAnalytics()
    };
  }

  @Roles(Role.ADMIN)
  @Get("nutrition")
  async getNutritionAnalytics() {
    return {
      data: await this.analyticsService.getNutritionAnalytics()
    };
  }

  @Roles(Role.ADMIN)
  @Get("payments")
  async getPaymentAnalytics() {
    return {
      data: await this.analyticsService.getPaymentAnalytics()
    };
  }
}
