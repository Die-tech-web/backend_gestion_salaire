/*
  Warnings:

  - You are about to drop the `Entreprise` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "public"."ContratType" AS ENUM ('JOURNALIER', 'FIXE', 'HONORAIRE');

-- CreateEnum
CREATE TYPE "public"."StatutEmploye" AS ENUM ('ACTIF', 'INACTIF');

-- CreateEnum
CREATE TYPE "public"."PayRunStatut" AS ENUM ('BROUILLON', 'APPROUVE', 'CLOTURE');

-- CreateEnum
CREATE TYPE "public"."PaiementStatut" AS ENUM ('ATTENTE', 'CONFIRME', 'ANNULE');

-- CreateEnum
CREATE TYPE "public"."ModePaiement" AS ENUM ('ESPECES', 'VIREMENT', 'ORANGE_MONEY', 'WAVE');

-- DropForeignKey
ALTER TABLE "public"."User" DROP CONSTRAINT "User_entrepriseId_fkey";

-- DropTable
DROP TABLE "public"."Entreprise";

-- DropTable
DROP TABLE "public"."User";

-- DropEnum
DROP TYPE "public"."PeriodType";

-- DropEnum
DROP TYPE "public"."Role";

-- CreateTable
CREATE TABLE "public"."Employe" (
    "id" SERIAL NOT NULL,
    "entrepriseId" INTEGER NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "typeContrat" "public"."ContratType" NOT NULL,
    "salaireBase" DOUBLE PRECISION NOT NULL,
    "poste" TEXT NOT NULL,
    "dateEmbauche" TIMESTAMP(3) NOT NULL,
    "statut" "public"."StatutEmploye" NOT NULL DEFAULT 'ACTIF',
    "actif" BOOLEAN NOT NULL DEFAULT true,
    "dateDesactivation" TIMESTAMP(3),
    "coordonneesBancaires" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Employe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."BulletinSalaire" (
    "id" SERIAL NOT NULL,
    "entrepriseId" INTEGER NOT NULL,
    "employeId" INTEGER NOT NULL,
    "payRunId" INTEGER,
    "mois" TEXT NOT NULL,
    "salaireNet" DECIMAL(10,2) NOT NULL,
    "salaireBase" DECIMAL(10,2) NOT NULL,
    "primes" DECIMAL(10,2),
    "deductions" DECIMAL(10,2),
    "dateGeneration" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "pdfPath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BulletinSalaire_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."PayRun" (
    "id" SERIAL NOT NULL,
    "entrepriseId" INTEGER NOT NULL,
    "periode" TIMESTAMP(3) NOT NULL,
    "statut" "public"."PayRunStatut" NOT NULL DEFAULT 'BROUILLON',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayRun_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Payment" (
    "id" SERIAL NOT NULL,
    "bulletinId" INTEGER NOT NULL,
    "montant" DECIMAL(10,2) NOT NULL,
    "modePaiement" "public"."ModePaiement" NOT NULL,
    "datePaiement" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "statut" "public"."PaiementStatut" NOT NULL DEFAULT 'ATTENTE',
    "numeroRecu" TEXT,
    "pdfPath" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "BulletinSalaire_salaireNet_idx" ON "public"."BulletinSalaire"("salaireNet");

-- CreateIndex
CREATE INDEX "BulletinSalaire_salaireBase_idx" ON "public"."BulletinSalaire"("salaireBase");

-- CreateIndex
CREATE UNIQUE INDEX "BulletinSalaire_employeId_mois_key" ON "public"."BulletinSalaire"("employeId", "mois");

-- CreateIndex
CREATE INDEX "Payment_montant_idx" ON "public"."Payment"("montant");

-- AddForeignKey
ALTER TABLE "public"."BulletinSalaire" ADD CONSTRAINT "BulletinSalaire_employeId_fkey" FOREIGN KEY ("employeId") REFERENCES "public"."Employe"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."BulletinSalaire" ADD CONSTRAINT "BulletinSalaire_payRunId_fkey" FOREIGN KEY ("payRunId") REFERENCES "public"."PayRun"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Payment" ADD CONSTRAINT "Payment_bulletinId_fkey" FOREIGN KEY ("bulletinId") REFERENCES "public"."BulletinSalaire"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
