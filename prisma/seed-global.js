import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
import bcrypt from "bcrypt";
const globalPrisma = new GlobalPrismaClient();
async function main() {
    // Create initial super-admin if not exists
    const email = "superadmin@example.com";
    const password = "password123"; // Change in production
    const hashedPassword = await bcrypt.hash(password, 10);
    const existingUser = await globalPrisma.user.findUnique({
        where: { email },
    });
    if (!existingUser) {
        await globalPrisma.user.create({
            data: {
                nom: "Super",
                prenom: "Admin",
                email,
                telephone: "123456789",
                password: hashedPassword,
                role: "SUPERADMIN",
            },
        });
        console.log("Super-admin created: superadmin@example.com / password123");
    }
    else {
        console.log("Super-admin already exists");
    }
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