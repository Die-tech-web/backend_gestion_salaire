import { PrismaClient as GlobalPrismaClient } from "@prisma/client-global";
const prisma = new GlobalPrismaClient();
async function main() {
    const users = await prisma.user.findMany({
        select: { id: true, email: true, role: true, createdAt: true },
        orderBy: { id: 'asc' }
    });
    console.log(JSON.stringify(users, null, 2));
}
main()
    .catch((e) => {
    console.error(e);
    process.exit(1);
})
    .finally(async () => {
    await prisma.$disconnect();
});
//# sourceMappingURL=check-global-users.js.map