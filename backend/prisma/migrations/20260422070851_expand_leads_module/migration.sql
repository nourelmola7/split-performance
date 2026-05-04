/*
  Warnings:

  - Added the required column `age` to the `Lead` table without a default value. This is not possible if the table is not empty.
  - Added the required column `competition` to the `Lead` table without a default value. This is not possible if the table is not empty.
  - Added the required column `injury` to the `Lead` table without a default value. This is not possible if the table is not empty.
  - Added the required column `notes` to the `Lead` table without a default value. This is not possible if the table is not empty.
  - Added the required column `service` to the `Lead` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Lead" ADD COLUMN     "age" INTEGER NOT NULL,
ADD COLUMN     "competition" TEXT NOT NULL,
ADD COLUMN     "injury" TEXT NOT NULL,
ADD COLUMN     "notes" TEXT NOT NULL,
ADD COLUMN     "service" TEXT NOT NULL;
