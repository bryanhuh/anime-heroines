"use client";

import { useState } from "react";

import SplashScreen from "@/components/SplashScreen";

export default function HomePage() {
  const [showSplash, setShowSplash] = useState(true);

  return (
    <main className="min-h-screen bg-black text-white">
      {showSplash ? (
        <SplashScreen onFinish={() => setShowSplash(false)} />
      ) : (
        <div className="flex items-center justify-center min-h-screen">
          {/* Homepage content goes here */}
          <h2 className="text-gray-400">Homepage (empty for now)</h2>
        </div>
      )}
    </main>
  );
}
