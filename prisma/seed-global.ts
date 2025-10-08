import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
import bcrypt from "bcrypt";

const globalPrisma = new GlobalPrismaClient();

async function main() {
  // Create Super Admin
  const superAdminEmail = "superadmin@die.com";
  const superAdminPassword = "password123";
  const superAdminHashedPassword = await bcrypt.hash(superAdminPassword, 10);

  const superAdmin = await globalPrisma.user.upsert({
    where: { email: superAdminEmail },
    update: {
      nom: "Super",
      prenom: "Admin",
      telephone: "123456789",
      password: superAdminHashedPassword,
      role: "SUPERADMIN",
    },
    create: {
      nom: "Super",
      prenom: "Admin",
      email: superAdminEmail,
      telephone: "123456789",
      password: superAdminHashedPassword,
      role: "SUPERADMIN",
    },
  });

  console.log(`Super-admin ready: ${superAdmin.email} / ${superAdminPassword}`);

  // Create Entreprise Promobile
  let entreprise = await globalPrisma.entreprise.findFirst({
    where: { name: "Promobile" },
  });

  if (!entreprise) {
    entreprise = await globalPrisma.entreprise.create({
      data: {
        name: "Promobile",
        adresse: "Dakar, Sénégal",
        devise: "XOF",
        periodeType: "MENSUELLE",
        dbSecretId: "promobile-secret",
        adminTelephone: "221123456789",
      },
    });
  }

  console.log(`Entreprise created: ${entreprise.name}`);

  // Create Admin for Promobile
  const adminEmail = "maman.niang@promobile.com";
  const adminPassword = "9e16313921d5ad5c";
  const adminHashedPassword = await bcrypt.hash(adminPassword, 10);

  const admin = await globalPrisma.user.upsert({
    where: { email: adminEmail },
    update: {
      nom: "Maman",
      prenom: "Niang",
      telephone: "221123456789",
      password: adminHashedPassword,
      role: "ADMIN",
      entrepriseId: entreprise.id,
    },
    create: {
      nom: "Maman",
      prenom: "Niang",
      email: adminEmail,
      telephone: "221123456789",
      password: adminHashedPassword,
      role: "ADMIN",
      entrepriseId: entreprise.id,
    },
  });

  console.log(`Admin ready: ${admin.email} / ${adminPassword}`);

  // Create Caissier for Promobile
  const caissierEmail = "niang.bibina@promobile-caissier.com";
  const caissierPassword = "1ebd31b3349d5501";
  const caissierHashedPassword = await bcrypt.hash(caissierPassword, 10);

  const caissier = await globalPrisma.user.upsert({
    where: { email: caissierEmail },
    update: {
      nom: "Bibina",
      prenom: "Niang",
      telephone: "221123456789",
      password: caissierHashedPassword,
      role: "CAISSIER",
      entrepriseId: entreprise.id,
    },
    create: {
      nom: "Bibina",
      prenom: "Niang",
      email: caissierEmail,
      telephone: "221123456789",
      password: caissierHashedPassword,
      role: "CAISSIER",
      entrepriseId: entreprise.id,
    },
  });

  console.log(`Caissier ready: ${caissier.email} / ${caissierPassword}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await globalPrisma.$disconnect();
  });
