/*
  Warnings:

  - Added the required column `updatedAt` to the `PayRun` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."PayRun" ADD COLUMN     "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ALTER COLUMN "periode" SET DATA TYPE TEXT;
