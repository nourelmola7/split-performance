import { Injectable } from "@nestjs/common";

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

@Injectable()
export class RateLimitService {
  private readonly entries = new Map<string, RateLimitEntry>();
  private mutationCount = 0;

  consume(key: string, windowMs: number, limit: number) {
    const now = Date.now();
    const existingEntry = this.entries.get(key);

    if (!existingEntry || existingEntry.resetAt <= now) {
      const nextEntry = {
        count: 1,
        resetAt: now + windowMs
      };

      this.entries.set(key, nextEntry);
      this.pruneExpiredEntries(now);

      return {
        allowed: true,
        remaining: Math.max(limit - 1, 0),
        resetAt: nextEntry.resetAt
      };
    }

    existingEntry.count += 1;
    this.entries.set(key, existingEntry);
    this.pruneExpiredEntries(now);

    return {
      allowed: existingEntry.count <= limit,
      remaining: Math.max(limit - existingEntry.count, 0),
      resetAt: existingEntry.resetAt
    };
  }

  private pruneExpiredEntries(now: number) {
    this.mutationCount += 1;

    if (this.mutationCount % 100 !== 0) {
      return;
    }

    for (const [key, entry] of this.entries.entries()) {
      if (entry.resetAt <= now) {
        this.entries.delete(key);
      }
    }
  }
}
