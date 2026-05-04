-- CreateEnum
CREATE TYPE "NutritionTrackingStatus" AS ENUM ('DONE', 'SKIPPED');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "assignedNutritionPlanId" UUID;

-- CreateTable
CREATE TABLE "NutritionPlan" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "isTemplate" BOOLEAN NOT NULL DEFAULT false,
    "createdById" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NutritionPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NutritionDay" (
    "id" UUID NOT NULL,
    "planId" UUID NOT NULL,
    "order" INTEGER NOT NULL,

    CONSTRAINT "NutritionDay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Meal" (
    "id" UUID NOT NULL,
    "dayId" UUID NOT NULL,
    "order" INTEGER NOT NULL,
    "mealName" TEXT NOT NULL,

    CONSTRAINT "Meal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FoodItem" (
    "id" UUID NOT NULL,
    "mealId" UUID NOT NULL,
    "order" INTEGER NOT NULL,
    "foodName" TEXT NOT NULL,
    "quantity" TEXT NOT NULL,
    "calories" INTEGER,
    "protein" DOUBLE PRECISION,
    "carbs" DOUBLE PRECISION,
    "fats" DOUBLE PRECISION,
    "notes" TEXT,

    CONSTRAINT "FoodItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NutritionTracking" (
    "id" UUID NOT NULL,
    "playerId" UUID NOT NULL,
    "dayId" UUID NOT NULL,
    "mealId" UUID NOT NULL,
    "status" "NutritionTrackingStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NutritionTracking_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "NutritionPlan_createdById_idx" ON "NutritionPlan"("createdById");

-- CreateIndex
CREATE INDEX "NutritionPlan_isTemplate_idx" ON "NutritionPlan"("isTemplate");

-- CreateIndex
CREATE INDEX "NutritionPlan_createdAt_idx" ON "NutritionPlan"("createdAt");

-- CreateIndex
CREATE INDEX "NutritionDay_planId_idx" ON "NutritionDay"("planId");

-- CreateIndex
CREATE UNIQUE INDEX "NutritionDay_planId_order_key" ON "NutritionDay"("planId", "order");

-- CreateIndex
CREATE INDEX "Meal_dayId_idx" ON "Meal"("dayId");

-- CreateIndex
CREATE UNIQUE INDEX "Meal_dayId_order_key" ON "Meal"("dayId", "order");

-- CreateIndex
CREATE INDEX "FoodItem_mealId_idx" ON "FoodItem"("mealId");

-- CreateIndex
CREATE UNIQUE INDEX "FoodItem_mealId_order_key" ON "FoodItem"("mealId", "order");

-- CreateIndex
CREATE INDEX "NutritionTracking_playerId_idx" ON "NutritionTracking"("playerId");

-- CreateIndex
CREATE INDEX "NutritionTracking_dayId_idx" ON "NutritionTracking"("dayId");

-- CreateIndex
CREATE INDEX "NutritionTracking_mealId_idx" ON "NutritionTracking"("mealId");

-- CreateIndex
CREATE INDEX "NutritionTracking_createdAt_idx" ON "NutritionTracking"("createdAt");

-- CreateIndex
CREATE INDEX "User_assignedNutritionPlanId_idx" ON "User"("assignedNutritionPlanId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_assignedNutritionPlanId_fkey" FOREIGN KEY ("assignedNutritionPlanId") REFERENCES "NutritionPlan"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NutritionPlan" ADD CONSTRAINT "NutritionPlan_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NutritionDay" ADD CONSTRAINT "NutritionDay_planId_fkey" FOREIGN KEY ("planId") REFERENCES "NutritionPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Meal" ADD CONSTRAINT "Meal_dayId_fkey" FOREIGN KEY ("dayId") REFERENCES "NutritionDay"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FoodItem" ADD CONSTRAINT "FoodItem_mealId_fkey" FOREIGN KEY ("mealId") REFERENCES "Meal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NutritionTracking" ADD CONSTRAINT "NutritionTracking_playerId_fkey" FOREIGN KEY ("playerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NutritionTracking" ADD CONSTRAINT "NutritionTracking_dayId_fkey" FOREIGN KEY ("dayId") REFERENCES "NutritionDay"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NutritionTracking" ADD CONSTRAINT "NutritionTracking_mealId_fkey" FOREIGN KEY ("mealId") REFERENCES "Meal"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
