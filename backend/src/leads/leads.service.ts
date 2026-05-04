import { Injectable, NotFoundException } from "@nestjs/common";
import { LeadStatus } from "@prisma/client";

import { PrismaService } from "../common/prisma/prisma.service";
import { CreateLeadDto } from "./dto/create-lead.dto";
import { GetLeadsQueryDto } from "./dto/get-leads-query.dto";
import { UpdateLeadStatusDto } from "./dto/update-lead-status.dto";

@Injectable()
export class LeadsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(query: GetLeadsQueryDto) {
    return this.prisma.lead.findMany({
      where: query.status
        ? {
            status: query.status
          }
        : undefined,
      orderBy: {
        createdAt: "desc"
      }
    });
  }

  create(payload: CreateLeadDto) {
    return this.prisma.lead.create({
      data: {
        age: payload.age,
        competition: payload.competition,
        injury: payload.injury,
        name: payload.name,
        notes: payload.notes,
        phone: payload.phone,
        service: payload.service,
        sport: payload.sport,
        status: LeadStatus.NEW
      }
    });
  }

  async updateStatus(id: string, payload: UpdateLeadStatusDto) {
    const existingLead = await this.prisma.lead.findUnique({
      where: {
        id
      },
      select: {
        id: true
      }
    });

    if (!existingLead) {
      throw new NotFoundException("Lead not found");
    }

    return this.prisma.lead.update({
      where: {
        id
      },
      data: {
        status: payload.status
      }
    });
  }
}
