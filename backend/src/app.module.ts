import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";

import { AppController } from "./app.controller";
import { AppService } from "./app.service";
import { ActivityModule } from "./activity/activity.module";
import { AnalyticsModule } from "./analytics/analytics.module";
import { AuthModule } from "./auth/auth.module";
import { PrismaModule } from "./common/prisma/prisma.module";
import { RateLimitModule } from "./common/rate-limit/rate-limit.module";
import { validateEnv } from "./config/env.validation";
import { ExercisesModule } from "./exercises/exercises.module";
import { LeadsModule } from "./leads/leads.module";
import { NutritionModule } from "./nutrition/nutrition.module";
import { PaymentsModule } from "./payments/payments.module";
import { PlansModule } from "./plans/plans.module";
import { PlayersModule } from "./players/players.module";
import { PostsModule } from "./posts/posts.module";
import { SubscriptionsModule } from "./subscriptions/subscriptions.module";
import { UsersModule } from "./users/users.module";
import { WorkoutsModule } from "./workouts/workouts.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv
    }),
    PrismaModule,
    RateLimitModule,
    ActivityModule,
    AnalyticsModule,
    AuthModule,
    ExercisesModule,
    UsersModule,
    LeadsModule,
    NutritionModule,
    PlansModule,
    PaymentsModule,
    PlayersModule,
    PostsModule,
    SubscriptionsModule,
    WorkoutsModule
  ],
  controllers: [AppController],
  providers: [AppService]
})
export class AppModule {}
