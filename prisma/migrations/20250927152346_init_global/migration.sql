/*
  Warnings:

  - You are about to drop the `BulletinSalaire` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Employe` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PayRun` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Payment` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."Role" AS ENUM ('SUPERADMIN', 'ADMIN', 'CAISSIER');

-- CreateEnum
CREATE TYPE "public"."PeriodType" AS ENUM ('MENSUELLE', 'HEBDOMADAIRE', 'JOURNALIERE');

-- DropForeignKey
ALTER TABLE "public"."BulletinSalaire" DROP CONSTRAINT "BulletinSalaire_employeId_fkey";

-- DropForeignKey
ALTER TABLE "public"."BulletinSalaire" DROP CONSTRAINT "BulletinSalaire_payRunId_fkey";

-- DropForeignKey
ALTER TABLE "public"."Payment" DROP CONSTRAINT "Payment_bulletinId_fkey";

-- DropTable
DROP TABLE "public"."BulletinSalaire";

-- DropTable
DROP TABLE "public"."Employe";

-- DropTable
DROP TABLE "public"."PayRun";

-- DropTable
DROP TABLE "public"."Payment";

-- DropEnum
DROP TYPE "public"."ContratType";

-- DropEnum
DROP TYPE "public"."ModePaiement";

-- DropEnum
DROP TYPE "public"."PaiementStatut";

-- DropEnum
DROP TYPE "public"."PayRunStatut";

-- DropEnum
DROP TYPE "public"."StatutEmploye";

-- CreateTable
CREATE TABLE "public"."Entreprise" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "logo" TEXT,
    "adresse" TEXT NOT NULL,
    "devise" TEXT NOT NULL DEFAULT 'XOF',
    "periodeType" "public"."PeriodType" NOT NULL DEFAULT 'MENSUELLE',
    "dbSecretId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Entreprise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."User" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "telephone" TEXT,
    "password" TEXT NOT NULL,
    "role" "public"."Role" NOT NULL,
    "entrepriseId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "public"."User"("email");

-- AddForeignKey
ALTER TABLE "public"."User" ADD CONSTRAINT "User_entrepriseId_fkey" FOREIGN KEY ("entrepriseId") REFERENCES "public"."Entreprise"("id") ON DELETE SET NULL ON UPDATE CASCADE;
