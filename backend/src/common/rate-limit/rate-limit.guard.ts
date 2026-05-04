import {
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";

import {
  RATE_LIMIT_BUCKET_KEY,
  type RateLimitBucket
} from "./rate-limit.decorator";
import { RateLimitService } from "./rate-limit.service";

type BucketConfig = {
  limit: number;
  message: string;
  windowMs: number;
};

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
    private readonly rateLimitService: RateLimitService
  ) {}

  canActivate(context: ExecutionContext) {
    const bucket = this.reflector.getAllAndOverride<RateLimitBucket | undefined>(
      RATE_LIMIT_BUCKET_KEY,
      [context.getHandler(), context.getClass()]
    );

    if (!bucket) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | string[] | undefined>;
      ip?: string;
    }>();
    const response = context.switchToHttp().getResponse<{
      setHeader: (name: string, value: string) => void;
    }>();
    const bucketConfig = this.resolveBucketConfig(bucket);
    const key = `${bucket}:${this.getRequestIdentifier(request)}`;
    const result = this.rateLimitService.consume(
      key,
      bucketConfig.windowMs,
      bucketConfig.limit
    );

    response.setHeader("X-RateLimit-Limit", String(bucketConfig.limit));
    response.setHeader("X-RateLimit-Remaining", String(result.remaining));
    response.setHeader("X-RateLimit-Reset", String(Math.ceil(result.resetAt / 1000)));

    if (!result.allowed) {
      response.setHeader(
        "Retry-After",
        String(Math.max(Math.ceil((result.resetAt - Date.now()) / 1000), 1))
      );

      throw new HttpException(bucketConfig.message, HttpStatus.TOO_MANY_REQUESTS);
    }

    return true;
  }

  private getRequestIdentifier(request: {
    headers: Record<string, string | string[] | undefined>;
    ip?: string;
  }) {
    const forwardedFor = request.headers["x-forwarded-for"];

    if (typeof forwardedFor === "string" && forwardedFor.trim().length > 0) {
      return forwardedFor.split(",")[0].trim();
    }

    if (Array.isArray(forwardedFor) && forwardedFor[0]?.trim().length) {
      return forwardedFor[0].split(",")[0].trim();
    }

    return request.ip ?? "anonymous";
  }

  private resolveBucketConfig(bucket: RateLimitBucket): BucketConfig {
    if (bucket === "AUTH_LOGIN") {
      return {
        limit: this.configService.get<number>("AUTH_RATE_LIMIT_MAX", 5),
        message: "Too many login attempts. Please try again shortly.",
        windowMs: this.configService.get<number>("AUTH_RATE_LIMIT_WINDOW_MS", 60_000)
      };
    }

    return {
      limit: this.configService.get<number>("LEAD_RATE_LIMIT_MAX", 5),
      message: "Too many lead submissions. Please wait before trying again.",
      windowMs: this.configService.get<number>("LEAD_RATE_LIMIT_WINDOW_MS", 300_000)
    };
  }
}
