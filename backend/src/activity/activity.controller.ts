import { Controller, Get, Query, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";

import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { ActivityService } from "./activity.service";
import { GetActivityQueryDto } from "./dto/get-activity-query.dto";

@Controller("activity-sessions")
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.ADMIN)
export class ActivityController {
  constructor(private readonly activityService: ActivityService) {}

  @Get()
  async findAll(@Query() query: GetActivityQueryDto) {
    return {
      data: await this.activityService.findAll(query)
    };
  }
}
