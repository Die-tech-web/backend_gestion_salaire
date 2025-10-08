import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
import bcrypt from "bcrypt";
const globalPrisma = new GlobalPrismaClient();
async function main() {
    // Allow override via env, else fallback to defaults
    const defaultEmail = "superadmin@example.com";
    const defaultPassword = "password123"; // Change in production
    const emailInput = process.env.SUPERADMIN_EMAIL || defaultEmail;
    const passwordInput = process.env.SUPERADMIN_PASSWORD || defaultPassword;
    const email = emailInput.trim().toLowerCase();
    const hashedPassword = await bcrypt.hash(passwordInput, 10);
    // Ensure the super admin exists and has the expected password
    const user = await globalPrisma.user.upsert({
        where: { email },
        update: {
            nom: "Super",
            prenom: "Admin",
            telephone: "123456789",
            password: hashedPassword,
            role: "SUPERADMIN",
        },
        create: {
            nom: "Super",
            prenom: "Admin",
            email,
            telephone: "123456789",
            password: hashedPassword,
            role: "SUPERADMIN",
        },
    });
    console.log(`Super-admin ready: ${user.email} / ${passwordInput}`);
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await globalPrisma.$disconnect();
});
//# sourceMappingURL=seed-global.js.map