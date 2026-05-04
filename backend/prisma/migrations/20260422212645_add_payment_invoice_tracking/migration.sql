/*
  Warnings:

  - Added the required column `type` to the `Payment` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "PaymentType" AS ENUM ('FULL', 'PARTIAL');

-- AlterTable
ALTER TABLE "Payment" ADD COLUMN     "notes" TEXT,
ADD COLUMN     "remainingAmount" DECIMAL(10,2) NOT NULL DEFAULT 0,
ADD COLUMN     "type" "PaymentType" NOT NULL;

-- CreateIndex
CREATE INDEX "Payment_type_idx" ON "Payment"("type");
