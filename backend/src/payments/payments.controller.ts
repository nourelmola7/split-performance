import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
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
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { GetPaymentsQueryDto } from "./dto/get-payments-query.dto";
import { PaymentsService } from "./payments.service";

@Controller()
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Get("payments")
  async findAll(@Query() query: GetPaymentsQueryDto) {
    return {
      data: await this.paymentsService.findAll(query)
    };
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post("payments")
  async create(@Body() payload: CreatePaymentDto) {
    return {
      data: await this.paymentsService.create(payload)
    };
  }

  @Get("players/:id/payments")
  async getPlayerPayments(
    @Param("id", new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.paymentsService.getPlayerPayments(id, user)
    };
  }

  @Get("players/:id/balance")
  async getPlayerBalance(
    @Param("id", new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.paymentsService.getPlayerBalance(id, user)
    };
  }
}
