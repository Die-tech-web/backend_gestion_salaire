import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
import { PrismaClient as EntreprisePrismaClient } from "@prisma/client";

const globalPrisma = new GlobalPrismaClient();
const entreprisePrisma = new EntreprisePrismaClient();

export { globalPrisma, entreprisePrisma };