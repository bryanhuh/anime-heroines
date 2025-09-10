import { prisma } from "@/lib/prisma";
import HeroSlider from "./HeroSlider"

export default async function HeroSection() {
  const characters = await prisma.character.findMany({
    take: 5, // fetch top 5 for now
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, bgImageUrl: true, imageUrl: true },
  });

  return <HeroSlider characters={characters} />;
}
