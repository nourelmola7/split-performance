import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException
} from "@nestjs/common";
import { PaymentType, Prisma, Role } from "@prisma/client";
import { randomBytes } from "node:crypto";

import type { AuthenticatedUser } from "../auth/interfaces/authenticated-user.interface";
import { PrismaService } from "../common/prisma/prisma.service";
import { CreatePaymentDto } from "./dto/create-payment.dto";
import { GetPaymentsQueryDto } from "./dto/get-payments-query.dto";

const paymentInclude = {
  player: {
    select: {
      id: true,
      name: true,
      username: true
    }
  }
} satisfies Prisma.PaymentInclude;

type PaymentWithPlayer = Prisma.PaymentGetPayload<{
  include: typeof paymentInclude;
}>;

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: GetPaymentsQueryDto) {
    const payments = await this.prisma.payment.findMany({
      where: query.playerId
        ? {
            playerId: query.playerId
          }
        : undefined,
      include: {
        ...paymentInclude
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return payments.map((payment) => this.serializePayment(payment));
  }

  async create(payload: CreatePaymentDto) {
    const player = await this.requirePlayer(payload.playerId);

    const remainingAmount =
      payload.type === PaymentType.FULL ? 0 : payload.remainingAmount;

    if (payload.type === PaymentType.PARTIAL && remainingAmount === undefined) {
      throw new BadRequestException(
        "remainingAmount is required when creating a partial payment"
      );
    }

    const payment = await this.prisma.payment.create({
      data: {
        player: {
          connect: {
            id: player.id
          }
        },
        amount: payload.amount,
        type: payload.type,
        remainingAmount: remainingAmount ?? 0,
        notes: payload.notes,
        invoiceId: await this.generateInvoiceId()
      },
      include: {
        ...paymentInclude
      }
    });

    return this.serializePayment(payment);
  }

  async getPlayerPayments(playerId: string, user: AuthenticatedUser) {
    await this.assertCanAccessPlayerPayments(playerId, user);
    const player = await this.requirePlayer(playerId);

    const payments = await this.prisma.payment.findMany({
      where: {
        playerId
      },
      include: {
        ...paymentInclude
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return {
      player: {
        id: player.id,
        name: player.name,
        username: player.username
      },
      payments: payments.map((payment) => this.serializePayment(payment))
    };
  }

  async getPlayerBalance(playerId: string, user: AuthenticatedUser) {
    await this.assertCanAccessPlayerPayments(playerId, user);
    const player = await this.requirePlayer(playerId);

    const [totals, latestPayment] = await Promise.all([
      this.prisma.payment.aggregate({
        where: {
          playerId
        },
        _sum: {
          amount: true
        }
      }),
      this.prisma.payment.findFirst({
        where: {
          playerId
        },
        orderBy: {
          createdAt: "desc"
        }
      })
    ]);

    return {
      player: {
        id: player.id,
        name: player.name,
        username: player.username
      },
      totalPaid: Number(totals._sum.amount ?? 0),
      remainingAmount: Number(latestPayment?.remainingAmount ?? 0),
      lastInvoiceId: latestPayment?.invoiceId ?? null,
      lastPaymentDate: latestPayment?.createdAt.toISOString() ?? null
    };
  }

  private serializePayment(payment: PaymentWithPlayer) {
    return {
      id: payment.id,
      amount: Number(payment.amount),
      type: payment.type,
      remainingAmount: Number(payment.remainingAmount),
      notes: payment.notes,
      invoiceId: payment.invoiceId,
      createdAt: payment.createdAt,
      player: payment.player
    };
  }

  private async requirePlayer(playerId: string) {
    const player = await this.prisma.user.findUnique({
      where: {
        id: playerId
      },
      select: {
        id: true,
        name: true,
        username: true,
        role: true
      }
    });

    if (!player || player.role !== Role.PLAYER) {
      throw new NotFoundException("Player not found");
    }

    return player;
  }

  private async assertCanAccessPlayerPayments(
    playerId: string,
    user: AuthenticatedUser
  ) {
    if (user.role === Role.ADMIN) {
      return;
    }

    if (user.role === Role.PLAYER && user.userId === playerId) {
      return;
    }

    throw new ForbiddenException(
      "You do not have permission to access this payment data"
    );
  }

  private async generateInvoiceId() {
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const dateStamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const invoiceId = `SP-${dateStamp}-${randomBytes(3).toString("hex").toUpperCase()}`;

      const existingPayment = await this.prisma.payment.findUnique({
        where: {
          invoiceId
        },
        select: {
          id: true
        }
      });

      if (!existingPayment) {
        return invoiceId;
      }
    }

    throw new InternalServerErrorException(
      "Unable to generate a unique invoice identifier"
    );
  }
}
