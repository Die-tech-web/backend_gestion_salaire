/*
  Warnings:

  - You are about to alter the column `salaireBase` on the `Employe` table. The data in that column could be lost. The data in that column will be cast from `DoublePrecision` to `Decimal(10,2)`.

*/
-- CreateEnum
CREATE TYPE "public"."StatutPointage" AS ENUM ('PRESENT', 'ABSENT', 'RETARD', 'CONGE');

-- AlterTable
ALTER TABLE "public"."Employe" ALTER COLUMN "salaireBase" SET DATA TYPE DECIMAL(10,2);

-- AlterTable
ALTER TABLE "public"."PayRun" ALTER COLUMN "updatedAt" DROP DEFAULT;

-- CreateTable
CREATE TABLE "public"."Pointage" (
    "id" SERIAL NOT NULL,
    "entrepriseId" INTEGER NOT NULL,
    "employeId" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "heureArrivee" TIMESTAMP(3),
    "heureDepart" TIMESTAMP(3),
    "statut" "public"."StatutPointage" NOT NULL DEFAULT 'PRESENT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Pointage_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Pointage_employeId_date_key" ON "public"."Pointage"("employeId", "date");

-- AddForeignKey
ALTER TABLE "public"."Pointage" ADD CONSTRAINT "Pointage_employeId_fkey" FOREIGN KEY ("employeId") REFERENCES "public"."Employe"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
