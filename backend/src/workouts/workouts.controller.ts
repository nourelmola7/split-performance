import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards
} from "@nestjs/common";

import { CurrentUser } from "../auth/decorators/current-user.decorator";
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard";
import type { AuthenticatedUser } from "../auth/interfaces/authenticated-user.interface";
import { CreatePreWorkoutCheckDto } from "./dto/create-pre-workout-check.dto";
import { SubmitWorkoutDto } from "./dto/submit-workout.dto";
import { WorkoutsService } from "./workouts.service";

@Controller()
@UseGuards(JwtAuthGuard)
export class WorkoutsController {
  constructor(private readonly workoutsService: WorkoutsService) {}

  @Post("workouts/submit")
  async submitWorkout(
    @Body() payload: SubmitWorkoutDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.workoutsService.submitWorkout(payload, user)
    };
  }

  @Post("workouts/check")
  async createPreWorkoutCheck(
    @Body() payload: CreatePreWorkoutCheckDto,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.workoutsService.createPreWorkoutCheck(payload, user)
    };
  }

  @Get("players/:id/workouts")
  async getPlayerWorkoutHistory(
    @Param("id", new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.workoutsService.getPlayerWorkoutHistory(id, user)
    };
  }

  @Get("players/:id/progress")
  async getPlayerProgress(
    @Param("id", new ParseUUIDPipe()) id: string,
    @CurrentUser() user: AuthenticatedUser
  ) {
    return {
      data: await this.workoutsService.getPlayerProgress(id, user)
    };
  }
}
