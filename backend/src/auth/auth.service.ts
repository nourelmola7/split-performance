import { Injectable, Logger, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";

import { PrismaService } from "../common/prisma/prisma.service";
import { publicUserSelect } from "../users/users.select";
import { LoginDto } from "./dto/login.dto";
import { PasswordService } from "./password.service";
import type { JwtPayload } from "./interfaces/jwt-payload.interface";

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly passwordService: PasswordService
  ) {}

  async login(payload: LoginDto) {
    this.logger.log(`Login attempt received for username="${payload.username}"`);

    try {
      const user = await this.prisma.user.findUnique({
        where: {
          username: payload.username
        }
      });

      if (!user) {
        this.logger.warn(`Login rejected for username="${payload.username}": user not found`);
        throw new UnauthorizedException("Invalid username or password");
      }

      const isPasswordValid = await this.passwordService.compare(
        payload.password,
        user.password
      );

      if (!isPasswordValid) {
        this.logger.warn(`Login rejected for username="${payload.username}": password mismatch`);
        throw new UnauthorizedException("Invalid username or password");
      }

      const activitySession = await this.prisma.activitySession.create({
        data: {
          user: {
            connect: {
              id: user.id
            }
          }
        }
      });
      const jwtPayload: JwtPayload = {
        sessionId: activitySession.id,
        userId: user.id,
        role: user.role,
        username: user.username
      };
      const accessToken = await this.jwtService.signAsync(jwtPayload);

      this.logger.log(`Login successful for username="${payload.username}" role=${user.role}`);

      return {
        access_token: accessToken,
        user: {
          id: user.id,
          name: user.name,
          username: user.username,
          role: user.role,
          createdAt: user.createdAt
        }
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      this.logger.error(
        `Login failed for username="${payload.username}"`,
        error instanceof Error ? error.stack : undefined
      );

      throw error;
    }
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: {
        id: userId
      },
      select: publicUserSelect
    });

    if (!user) {
      throw new UnauthorizedException("User not found");
    }

    return {
      data: user
    };
  }

  async logout(userId: string, sessionId: string) {
    const activeSession = await this.prisma.activitySession.findFirst({
      where: {
        id: sessionId,
        userId,
        logoutAt: null
      },
      select: {
        id: true
      }
    });

    if (activeSession) {
      await this.prisma.activitySession.update({
        where: {
          id: activeSession.id
        },
        data: {
          logoutAt: new Date()
        }
      });
    }

    return {
      data: {
        loggedOut: true
      }
    };
  }
}
