-- CreateEnum
CREATE TYPE "public"."BulletinStatut" AS ENUM ('BROUILLON', 'APPROUVE', 'CLOTURE');

-- AlterTable
ALTER TABLE "public"."BulletinSalaire" ADD COLUMN     "statut" "public"."BulletinStatut" NOT NULL DEFAULT 'BROUILLON';
