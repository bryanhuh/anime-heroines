"use client";

import { useEffect, useRef, useState } from "react";
import { Orbitron } from "next/font/google";
import gsap from "gsap";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["400", "700"],
});

export default function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const tl = gsap.timeline({
      onComplete: () => {
        // fade out after animation finishes
        gsap.to(textRef.current, {
          opacity: 0,
          duration: 1,
          onComplete: onFinish,
        });
      },
    });

    tl.fromTo(
      textRef.current,
      { opacity: 0, scale: 0.8 },
      { opacity: 1, scale: 1, duration: 1.5, ease: "power3.out" }
    );

    tl.to(textRef.current, { scale: 1.1, duration: 0.5, ease: "power1.inOut" });
  }, [onFinish]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black z-50">
      <h1
        ref={textRef}
        className={`${orbitron.className} text-white text-7xl font-bold tracking-widest uppercase`}
      >
        heroi
        <span className="text-pink-300 inline-block transform rotate-y-180">
          n
        </span>
        es
      </h1>
    </div>
  );
}
