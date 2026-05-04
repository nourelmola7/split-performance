import { Global, Module } from "@nestjs/common";

import { RateLimitGuard } from "./rate-limit.guard";
import { RateLimitService } from "./rate-limit.service";

@Global()
@Module({
  exports: [RateLimitGuard, RateLimitService],
  providers: [RateLimitGuard, RateLimitService]
})
export class RateLimitModule {}
