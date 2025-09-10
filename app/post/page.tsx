"use client";

import CharacterDescription from "@/components/shared/CharacterDescription";
import React, { useState } from "react";
import ReactMarkdown from "react-markdown";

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
  const [bgImageFile, setBgImageFile] = useState<File | null>(null);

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

  const handleAdd = async () => {
    if (!result) return;
    setSaving(true);

    const formData = new FormData();
    formData.append("anilistId", String(result.id));
    formData.append("name", result.name.full);
    formData.append("description", result.description || "No description");
    formData.append("imageUrl", result.image.large);
    formData.append("extra", JSON.stringify(result));
    if (bgImageFile) formData.append("bgImage", bgImageFile);

    const res = await fetch("/api/characters", {
      method: "POST",
      body: formData,
    });

    if (res.ok) {
      alert("Character added to DB!");
      setBgImageFile(null); // reset state
    } else {
      alert("Error adding character.");
    }

    setSaving(false);
  };

  return (
    <div className="flex h-[100vh] flex-col items-center justify-center gap-4 p-6">
      <div className="flex gap-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search AniList characters..."
          className="border text-black px-4 py-2 rounded-lg"
        />
        <button
          onClick={handleSearch}
          disabled={loading}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          {loading ? "Searching..." : "Search"}
        </button>
      </div>

      {result && (
        <div className="mt-6 flex flex-col items-center text-center">
          <h2 className="text-2xl font-bold">{result.name.full}</h2>
          <img
            src={result.image.large}
            alt={result.name.full}
            className="w-32 h-32 object-cover mt-2 rounded-lg shadow-md"
          />

          {/* <div className="mt-4 max-w-2xl text-gray-800 prose prose-sm prose-p:leading-relaxed prose-headings:mb-2 prose-strong:text-black prose-a:text-blue-600">
            <ReactMarkdown>{result.description}</ReactMarkdown>
          </div> */}

          <CharacterDescription result={result} />

          <div className="mt-8 flex flex-col items-center justify-center border border-gray-300 rounded-lg p-6 shadow-md w-full max-w-md mx-auto bg-white">
            <label className="block mb-3 text-lg font-semibold text-gray-700">
              Upload Background Image
            </label>
            <input
              type="file"
              accept="image/*"
              className="block w-full text-sm text-gray-600 
               file:mr-4 file:py-2 file:px-4
               file:rounded-full file:border-0
               file:text-sm file:font-semibold
               file:bg-blue-50 file:text-blue-700
               hover:file:bg-blue-100
               transition-all duration-200 ease-in-out"
              onChange={(e) =>
                setBgImageFile(e.target.files ? e.target.files[0] : null)
              }
            />
            {bgImageFile && (
              <p className="text-sm text-gray-600 mt-3">
                Selected:{" "}
                <span className="font-medium">{bgImageFile.name}</span>
              </p>
            )}
          </div>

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
