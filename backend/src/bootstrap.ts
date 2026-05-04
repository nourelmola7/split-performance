import { Logger, ValidationPipe, type INestApplication } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";

import { AppModule } from "./app.module";

export async function createApp() {
  const app = await NestFactory.create(AppModule);
  configureApp(app);
  return app;
}

export function configureApp(app: INestApplication) {
  const configService = app.get(ConfigService);
  const appLogger = new Logger("Bootstrap");
  const corsOrigins = configService
    .get<string | undefined>("CORS_ALLOWED_ORIGINS")
    ?.split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
  const expressApp = app.getHttpAdapter().getInstance();

  if (typeof expressApp.disable === "function") {
    expressApp.disable("x-powered-by");
  }

  if (configService.get<boolean>("TRUST_PROXY", false) && typeof expressApp.set === "function") {
    expressApp.set("trust proxy", 1);
  }

  app.setGlobalPrefix("api/v1");
  app.enableShutdownHooks();
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true
    })
  );
  app.use(
    (
      request: { method?: string; originalUrl?: string },
      response: {
        on: (event: string, listener: () => void) => void;
        setHeader: (name: string, value: string) => void;
        statusCode?: number;
      },
      next: () => void
    ) => {
      const startedAt = Date.now();

      response.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
      response.setHeader("X-Content-Type-Options", "nosniff");
      response.setHeader("X-Frame-Options", "DENY");
      response.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
      response.setHeader("Cross-Origin-Opener-Policy", "same-origin");
      response.setHeader("Cross-Origin-Resource-Policy", "same-origin");

      if (process.env.NODE_ENV === "production") {
        response.setHeader(
          "Strict-Transport-Security",
          "max-age=31536000; includeSubDomains; preload"
        );
      }

      response.on("finish", () => {
        appLogger.log(
          `${request.method ?? "UNKNOWN"} ${request.originalUrl ?? "/"} ${response.statusCode ?? 0} ${Date.now() - startedAt}ms`
        );
      });

      next();
    }
  );

  if ((corsOrigins && corsOrigins.length > 0) || process.env.NODE_ENV !== "production") {
    app.enableCors({
      methods: ["GET", "POST", "PATCH", "DELETE"],
      origin:
        corsOrigins && corsOrigins.length > 0 ? corsOrigins : ["http://localhost:3000"]
    });
  }
}

export async function bootstrap() {
  const app = await createApp();
  const configService = app.get(ConfigService);
  const appLogger = new Logger("Bootstrap");
  const port = configService.get<number>("PORT", 4000);

  await app.listen(port);
  appLogger.log(`API listening on port ${port}`);
}
