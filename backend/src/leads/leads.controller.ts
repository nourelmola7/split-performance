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

import { RateLimit } from "../common/rate-limit/rate-limit.decorator";
import { RateLimitGuard } from "../common/rate-limit/rate-limit.guard";
import { Roles } from "../auth/decorators/roles.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import { RolesGuard } from "../auth/guards/roles.guard";
import { CreateLeadDto } from "./dto/create-lead.dto";
import { GetLeadsQueryDto } from "./dto/get-leads-query.dto";
import { UpdateLeadStatusDto } from "./dto/update-lead-status.dto";
import { LeadsService } from "./leads.service";

@Controller("leads")
export class LeadsController {
  constructor(private readonly leadsService: LeadsService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Get()
  async findAll(@Query() query: GetLeadsQueryDto) {
    return {
      data: await this.leadsService.findAll(query)
    };
  }

  @UseGuards(RateLimitGuard)
  @RateLimit("LEAD_CAPTURE")
  @Post()
  async create(@Body() payload: CreateLeadDto) {
    return {
      data: await this.leadsService.create(payload)
    };
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(":id")
  async updateStatus(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() payload: UpdateLeadStatusDto
  ) {
    return {
      data: await this.leadsService.updateStatus(id, payload)
    };
  }
}
