import { SetMetadata } from "@nestjs/common";

export type RateLimitBucket = "AUTH_LOGIN" | "LEAD_CAPTURE";

export const RATE_LIMIT_BUCKET_KEY = "rate-limit-bucket";

export const RateLimit = (bucket: RateLimitBucket) =>
  SetMetadata(RATE_LIMIT_BUCKET_KEY, bucket);
