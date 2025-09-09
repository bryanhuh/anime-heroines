"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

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
        className="text-white text-6xl font-bold tracking-wide uppercase"
      >
        heroines
      </h1>
    </div>
  );
}
