import { getAuthServiceTests } from "./auth.service.spec";
import { getAuthorizationServiceTests } from "./authorization.service.spec";
import { getJwtStrategyTests } from "./jwt.strategy.spec";
import { getRateLimitServiceTests } from "./rate-limit.service.spec";

type TestCase = {
  name: string;
  run: () => Promise<void>;
};

async function main() {
  const tests: TestCase[] = [
    ...getAuthServiceTests(),
    ...getAuthorizationServiceTests(),
    ...getJwtStrategyTests(),
    ...getRateLimitServiceTests()
  ];

  let passed = 0;

  for (const test of tests) {
    try {
      await test.run();
      passed += 1;
      console.log(`PASS ${test.name}`);
    } catch (error) {
      console.error(`FAIL ${test.name}`);
      console.error(error);
      process.exitCode = 1;
      break;
    }
  }

  if (process.exitCode && process.exitCode !== 0) {
    return;
  }

  console.log(`Passed ${passed}/${tests.length} tests`);
}

void main();
