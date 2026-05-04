import assert from "node:assert/strict";

import { RateLimitService } from "../src/common/rate-limit/rate-limit.service";

type TestCase = {
  name: string;
  run: () => Promise<void>;
};

function withFakeNow<T>(timestamp: number, callback: () => T) {
  const originalNow = Date.now;
  Date.now = () => timestamp;

  try {
    return callback();
  } finally {
    Date.now = originalNow;
  }
}

export function getRateLimitServiceTests(): TestCase[] {
  return [
    {
      name: "RateLimitService blocks requests after the configured limit",
      async run() {
        const service = new RateLimitService();

        withFakeNow(1_000, () => {
          const first = service.consume("login:127.0.0.1", 60_000, 2);
          const second = service.consume("login:127.0.0.1", 60_000, 2);
          const third = service.consume("login:127.0.0.1", 60_000, 2);

          assert.equal(first.allowed, true);
          assert.equal(first.remaining, 1);
          assert.equal(second.allowed, true);
          assert.equal(second.remaining, 0);
          assert.equal(third.allowed, false);
          assert.equal(third.remaining, 0);
        });
      }
    },
    {
      name: "RateLimitService resets counts after the window expires",
      async run() {
        const service = new RateLimitService();

        withFakeNow(5_000, () => {
          service.consume("lead:127.0.0.1", 1_000, 1);
          service.consume("lead:127.0.0.1", 1_000, 1);
        });

        withFakeNow(6_100, () => {
          const result = service.consume("lead:127.0.0.1", 1_000, 1);

          assert.equal(result.allowed, true);
          assert.equal(result.remaining, 0);
        });
      }
    }
  ];
}
