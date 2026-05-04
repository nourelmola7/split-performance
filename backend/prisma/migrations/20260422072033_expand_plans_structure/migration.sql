/*
  Warnings:

  - You are about to drop the column `assignedToId` on the `Plan` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "Plan" DROP CONSTRAINT "Plan_assignedToId_fkey";

-- DropIndex
DROP INDEX "Plan_assignedToId_idx";

-- AlterTable
ALTER TABLE "Plan" DROP COLUMN "assignedToId";

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "assignedPlanId" UUID;

-- CreateTable
CREATE TABLE "PlanMonth" (
    "id" UUID NOT NULL,
    "planId" UUID NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "PlanMonth_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanWeek" (
    "id" UUID NOT NULL,
    "monthId" UUID NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "PlanWeek_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlanDay" (
    "id" UUID NOT NULL,
    "weekId" UUID NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "PlanDay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Exercise" (
    "id" UUID NOT NULL,
    "dayId" UUID NOT NULL,
    "order" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "sets" INTEGER NOT NULL,
    "reps" INTEGER,
    "time" TEXT,
    "rest" TEXT,
    "intensity" TEXT,
    "notes" TEXT,

    CONSTRAINT "Exercise_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PlanMonth_planId_idx" ON "PlanMonth"("planId");

-- CreateIndex
CREATE UNIQUE INDEX "PlanMonth_planId_order_key" ON "PlanMonth"("planId", "order");

-- CreateIndex
CREATE INDEX "PlanWeek_monthId_idx" ON "PlanWeek"("monthId");

-- CreateIndex
CREATE UNIQUE INDEX "PlanWeek_monthId_order_key" ON "PlanWeek"("monthId", "order");

-- CreateIndex
CREATE INDEX "PlanDay_weekId_idx" ON "PlanDay"("weekId");

-- CreateIndex
CREATE UNIQUE INDEX "PlanDay_weekId_order_key" ON "PlanDay"("weekId", "order");

-- CreateIndex
CREATE INDEX "Exercise_dayId_idx" ON "Exercise"("dayId");

-- CreateIndex
CREATE UNIQUE INDEX "Exercise_dayId_order_key" ON "Exercise"("dayId", "order");

-- CreateIndex
CREATE INDEX "User_assignedPlanId_idx" ON "User"("assignedPlanId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_assignedPlanId_fkey" FOREIGN KEY ("assignedPlanId") REFERENCES "Plan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanMonth" ADD CONSTRAINT "PlanMonth_planId_fkey" FOREIGN KEY ("planId") REFERENCES "Plan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanWeek" ADD CONSTRAINT "PlanWeek_monthId_fkey" FOREIGN KEY ("monthId") REFERENCES "PlanMonth"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanDay" ADD CONSTRAINT "PlanDay_weekId_fkey" FOREIGN KEY ("weekId") REFERENCES "PlanWeek"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Exercise" ADD CONSTRAINT "Exercise_dayId_fkey" FOREIGN KEY ("dayId") REFERENCES "PlanDay"("id") ON DELETE CASCADE ON UPDATE CASCADE;
