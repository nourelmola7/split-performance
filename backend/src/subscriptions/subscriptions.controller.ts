import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards
} from "@nestjs/common";
import { Role } from "@prisma/client";

import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import type { AuthenticatedUser } from "../auth/interfaces/authenticated-user.interface";
import { CreateSubscriptionDto } from "./dto/create-subscription.dto";
import { GetSubscriptionsQueryDto } from "./dto/get-subscriptions-query.dto";
import { UpdateSubscriptionDto } from "./dto/update-subscription.dto";
import { SubscriptionsService } from "./subscriptions.service";

@Controller()
@UseGuards(JwtAuthGuard)
export class SubscriptionsController {
  constructor(private readonly subscriptionsService: SubscriptionsService) {}

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Get("subscriptions")
  async findAll(@Query() query: GetSubscriptionsQueryDto) {
    return {
      data: await this.subscriptionsService.findAll(query)
    };
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post("subscriptions")
  async create(@Body() payload: CreateSubscriptionDto) {
    return {
      data: await this.subscriptionsService.create(payload)
    };
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Patch("subscriptions/:id")
  async update(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() payload: UpdateSubscriptionDto
  ) {
    return {
      data: await this.subscriptionsService.update(id, payload)
    };
  }

  @Get("players/:id/subscription")
  async getPlayerSubscription(
    @Param("id", new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.subscriptionsService.getPlayerSubscription(id, user)
    };
  }
}
