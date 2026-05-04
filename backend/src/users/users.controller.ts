import {
  Body,
  Controller,
  Delete,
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
import { CreateUserDto } from "./dto/create-user.dto";
import { GetUsersQueryDto } from "./dto/get-users-query.dto";
import { ResetPasswordDto } from "./dto/reset-password.dto";
import { UpdateUserDto } from "./dto/update-user.dto";
import { UsersService } from "./users.service";

@Controller("users")
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Roles(Role.ADMIN)
  @Get("admin-only")
  adminOnly(@CurrentUser() user: AuthenticatedUser) {
    return {
      data: {
        message: "Admin route access granted",
        user
      }
    };
  }

  @Roles(Role.COACH)
  @Get("coach-only")
  coachOnly(@CurrentUser() user: AuthenticatedUser) {
    return {
      data: {
        message: "Coach route access granted",
        user
      }
    };
  }

  @Roles(Role.ADMIN)
  @Get()
  async findAll(@Query() query: GetUsersQueryDto) {
    return {
      data: await this.usersService.findAll(query)
    };
  }

  @Roles(Role.ADMIN)
  @Get(":id")
  async findOne(@Param("id", new ParseUUIDPipe()) id: string) {
    return {
      data: await this.usersService.findOne(id)
    };
  }

  @Roles(Role.ADMIN)
  @Post()
  async create(@Body() payload: CreateUserDto) {
    return {
      data: await this.usersService.create(payload)
    };
  }

  @Roles(Role.ADMIN)
  @Patch(":id")
  async update(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() payload: UpdateUserDto
  ) {
    return {
      data: await this.usersService.update(id, payload)
    };
  }

  @Roles(Role.ADMIN)
  @Post(":id/reset-password")
  async resetPassword(
    @Param("id", new ParseUUIDPipe()) id: string,
    @Body() payload: ResetPasswordDto
  ) {
    return {
      data: await this.usersService.resetPassword(id, payload)
    };
  }

  @Roles(Role.ADMIN)
  @Delete(":id")
  async remove(@Param("id", new ParseUUIDPipe()) id: string) {
    return {
      data: await this.usersService.remove(id)
    };
  }
}
