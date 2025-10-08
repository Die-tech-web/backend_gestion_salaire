import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const entrepriseId = 1; // From seed-global.ts
  const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM format

  console.log("Seeding entreprise data...");

  // Create employees
  const employees = [
    {
      nom: "Diop",
      prenom: "Amadou",
      typeContrat: "FIXE" as const,
      salaireBase: 500000.00,
      poste: "Développeur",
      dateEmbauche: new Date("2023-01-15"),
    },
    {
      nom: "Ndiaye",
      prenom: "Fatou",
      typeContrat: "FIXE" as const,
      salaireBase: 450000.00,
      poste: "Comptable",
      dateEmbauche: new Date("2023-02-01"),
    },
    {
      nom: "Sarr",
      prenom: "Moussa",
      typeContrat: "JOURNALIER" as const,
      salaireBase: 25000.00,
      poste: "Agent de sécurité",
      dateEmbauche: new Date("2023-03-10"),
    },
    {
      nom: "Ba",
      prenom: "Amina",
      typeContrat: "HONORAIRE" as const,
      salaireBase: 300000.00,
      poste: "Consultant",
      dateEmbauche: new Date("2023-04-05"),
    },
    {
      nom: "Gaye",
      prenom: "Ibrahima",
      typeContrat: "FIXE" as const,
      salaireBase: 400000.00,
      poste: "Manager",
      dateEmbauche: new Date("2023-01-20"),
    },
  ];

  const createdEmployees = [];
  for (const emp of employees) {
    const employee = await prisma.employe.create({
      data: {
        ...emp,
        entrepriseId,
      },
    });
    createdEmployees.push(employee);
  }

  console.log(`Created ${createdEmployees.length} employees`);

  // Create pay runs
  const payRuns = [
    {
      periode: currentMonth,
      statut: "APPROUVE" as const,
    },
    {
      periode: "2024-10",
      statut: "BROUILLON" as const,
    },
  ];

  const createdPayRuns = [];
  for (const pr of payRuns) {
    const payRun = await prisma.payRun.create({
      data: {
        ...pr,
        entrepriseId,
      },
    });
    createdPayRuns.push(payRun);
  }

  console.log(`Created ${createdPayRuns.length} pay runs`);

  // Create bulletins for current month
  const currentPayRun = createdPayRuns.find(pr => pr.periode === currentMonth) || createdPayRuns[0];
  const bulletins = [];
  for (const emp of createdEmployees) {
    const bulletin = await prisma.bulletinSalaire.create({
      data: {
        employeId: emp.id,
        payRunId: currentPayRun.id,
        entrepriseId,
        mois: currentMonth,
        salaireNet: Number(emp.salaireBase) * 0.8, // 80% after deductions
        salaireBase: emp.salaireBase,
        primes: Number(emp.salaireBase) * 0.1,
        deductions: Number(emp.salaireBase) * 0.1,
      },
    });
    bulletins.push(bulletin);
  }

  console.log(`Created ${bulletins.length} bulletins`);

  // Create payments for some bulletins
  const payments = [];
  for (let i = 0; i < 3; i++) {
    const payment = await prisma.payment.create({
      data: {
        bulletinId: bulletins[i].id,
        montant: bulletins[i].salaireNet,
        modePaiement: "VIREMENT" as const,
        datePaiement: new Date(),
        statut: "CONFIRME" as const,
      },
    });
    payments.push(payment);
  }

  console.log(`Created ${payments.length} payments`);

  // Create pointages for current month
  const currentDate = new Date();
  const pointages = [];
  for (const emp of createdEmployees) {
    // Create pointages for the last 5 days
    for (let i = 0; i < 5; i++) {
      const date = new Date(currentDate);
      date.setDate(date.getDate() - i);

      const pointage = await prisma.pointage.create({
        data: {
          employeId: emp.id,
          entrepriseId,
          date,
          heureArrivee: new Date(date.getTime() + 9 * 60 * 60 * 1000), // 9 AM
          heureDepart: new Date(date.getTime() + 17 * 60 * 60 * 1000), // 5 PM
          statut: "PRESENT" as const,
        },
      });
      pointages.push(pointage);
    }
  }

  console.log(`Created ${pointages.length} pointages`);

  console.log("Seeding completed!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });