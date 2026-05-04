import { Injectable, NotFoundException } from "@nestjs/common";

import { PrismaService } from "../common/prisma/prisma.service";
import { CreateExerciseDto } from "./dto/create-exercise.dto";

@Injectable()
export class ExercisesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    const exercises = await this.prisma.exerciseLibrary.findMany({
      orderBy: [{ name: "asc" }, { createdAt: "desc" }]
    });

    return exercises.map((exercise) => this.serializeExercise(exercise));
  }

  async create(payload: CreateExerciseDto) {
    const exercise = await this.prisma.exerciseLibrary.create({
      data: {
        name: payload.name.trim(),
        videoUrl: payload.videoUrl?.trim() || null
      }
    });

    return this.serializeExercise(exercise);
  }

  async remove(id: string) {
    await this.requireExercise(id);

    await this.prisma.exerciseLibrary.delete({
      where: {
        id
      }
    });

    return {
      id
    };
  }

  private async requireExercise(id: string) {
    const exercise = await this.prisma.exerciseLibrary.findUnique({
      where: {
        id
      },
      select: {
        id: true
      }
    });

    if (!exercise) {
      throw new NotFoundException("Exercise not found");
    }
  }

  private serializeExercise(exercise: {
    id: string;
    name: string;
    videoUrl: string | null;
    createdAt: Date;
    updatedAt: Date;
  }) {
    return {
      id: exercise.id,
      name: exercise.name,
      videoUrl: exercise.videoUrl,
      createdAt: exercise.createdAt.toISOString(),
      updatedAt: exercise.updatedAt.toISOString()
    };
  }
}
