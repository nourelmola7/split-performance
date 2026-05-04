import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";

import { PrismaService } from "../../common/prisma/prisma.service";
import type { AuthenticatedUser } from "../interfaces/authenticated-user.interface";
import type { JwtPayload } from "../interfaces/jwt-payload.interface";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>("JWT_SECRET")
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const activeSession = await this.prisma.activitySession.findFirst({
      where: {
        id: payload.sessionId,
        userId: payload.userId,
        logoutAt: null
      },
      select: {
        id: true
      }
    });

    if (!activeSession) {
      throw new UnauthorizedException("Session is no longer active");
    }

    return {
      sessionId: payload.sessionId,
      userId: payload.userId,
      role: payload.role,
      username: payload.username
    };
  }
}
