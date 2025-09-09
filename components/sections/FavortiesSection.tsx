import { useEffect, useState } from "react";
import { getUserFavoriteCharacters } from "@/lib/anilist";
import Image from "next/image";

export interface AniListCharacter {
  id: number;
  name: { full: string };
  image: { large: string };
};


export default function HeroSection() {
const [characters, setCharacters] = useState<AniListCharacter[]>([]);

  useEffect(() => {
    getUserFavoriteCharacters("breezarre").then(setCharacters);
  }, []);

  console.log('characters: ', characters)

  return (
    <section className="grid grid-cols-2 md:grid-cols-3 gap-6 w-full">
      {characters.map((char) => (
        <div
          key={char.id}
          className="relative group overflow-hidden rounded-2xl"
        >
          <div className="relative w-100 h-80">
            <Image
              src={char.image.large}
              alt={char.name.full}
              fill
              className="object-cover"
            />
          </div>

          <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
            <h2 className="text-white text-xl font-bold">{char.name.full}</h2>
          </div>
        </div>
      ))}
    </section>
  );
}
