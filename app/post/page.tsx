"use client";

import React, { useState } from "react";

type AniListCharacter = {
  id: number;
  name: { full: string };
  description: string;
  image: { large: string };
};


export default function PostPage() {
  const [search, setSearch] = useState("");
  const [result, setResult] = useState<AniListCharacter | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // 🔍 Search AniList API
  const handleSearch = async () => {
    if (!search.trim()) return;
    setLoading(true);

    const query = `
      query ($search: String) {
        Character(search: $search) {
          id
          name {
            full
          }
          description(asHtml: false)
          image {
            large
          }
        }
      }
    `;

    const variables = { search };

    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, variables }),
    });

    const data = await res.json();
    // setResult(data.data.Character);
    setResult(data.data.Character as AniListCharacter);
    setLoading(false);
  };

  // 💾 Save to DB
  const handleAdd = async () => {
    if (!result) return;
    setSaving(true);

    const res = await fetch("/api/characters", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        anilistId: result.id,
        name: result.name.full,
        description: result.description || "No description",
        imageUrl: result.image.large,
        extra: result,
      }),
    });

    if (res.ok) {
      alert("Character added to DB!");
    } else {
      alert("Error adding character.");
    }

    setSaving(false);
  };

  return (
    <div className="flex h-[100vh] flex-col items-center justify-center gap-4 p-6">
      {/* Search Field */}
      <div className="flex gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search AniList characters..."
          className="border px-4 py-2 rounded-lg"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {/* Result */}
      {result && (
        <div className="mt-6 flex flex-col items-center">
          <h2 className="text-2xl font-bold">{result.name.full}</h2>
          <img
            src={result.image.large}
            alt={result.name.full}
            className="w-32 h-32 object-cover mt-2 rounded-lg"
          />
          <p className="text-center text-gray-600 mt-2 max-w-md line-clamp-4">
            {result.description}
          </p>

          <button
            onClick={handleAdd}
            disabled={saving}
            className="mt-4 bg-green-600 text-white px-6 py-2 rounded-lg"
          >
            {saving ? "Adding..." : "Add"}
          </button>
        </div>
      )}
    </div>
  );
}
