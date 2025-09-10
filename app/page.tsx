import { prisma } from "@/lib/prisma";
import SplashWrapper from "@/components/SplashWrapper";
import HeroSlider from "@/components/HeroSlider";

export default async function HomePage() {
  const characters = await prisma.character.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, bgImageUrl: true, imageUrl: true },
  });

  return (
    <main className="min-h-screen bg-black text-white">
      <SplashWrapper>
        <HeroSlider characters={characters} />
      </SplashWrapper>
    </main>
  );
}
