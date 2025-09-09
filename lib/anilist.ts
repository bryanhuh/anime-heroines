import { AniListCharacter } from "@/components/sections/FavortiesSection";

export async function getUserFavoriteCharacters(username: string): Promise<AniListCharacter[]> {
  const query = `
    query ($name: String) {
      User(name: $name) {
        id
        name
        favourites {
          characters {
            nodes {
              id
              name {
                full
              }
              image {
                large
              }
            }
          }
        }
      }
    }
  `;

  const variables = { name: username };

  const res = await fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });

  const data = await res.json();
  return data.data.User.favourites.characters.nodes;
}
