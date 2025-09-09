import { prisma } from "../lib/prisma";

async function main() {
  const chars = await prisma.character.findMany();
  console.log(chars);
}

main().catch(console.error).finally(() => prisma.$disconnect());
