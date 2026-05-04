import { Injectable } from "@nestjs/common";

import { PrismaService } from "./common/prisma/prisma.service";

@Injectable()
export class AppService {
  constructor(private readonly prisma: PrismaService) {}

  async getHealth() {
    await this.prisma.$queryRaw`SELECT 1`;

    return {
      data: {
        database: "ok",
        name: "Split Performance API",
        status: "ok",
        timestamp: new Date().toISOString()
      }
    };
  }
}
