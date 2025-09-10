"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Image from "next/image";
import { Orbitron } from "next/font/google";

const orbitron = Orbitron({
  subsets: ["latin"],
  weight: ["400", "700"],
});

interface Character {
  id: number;
  name: string;
  bgImageUrl: string | null;
  imageUrl: string | null;
}

export default function HeroSlider({
  characters,
}: {
  characters: Character[];
}) {
  const [index, setIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const slidesRef = useRef<Array<HTMLDivElement | null>>([]);
  const bgRef = useRef<Array<HTMLDivElement | null>>([]);
  const prevIndexRef = useRef(0);

  // helper to assign refs
  const setSlideRef = (el: HTMLDivElement | null, i: number) => {
    slidesRef.current[i] = el;
  };
  const setBgRef = (el: HTMLDivElement | null, i: number) => {
    bgRef.current[i] = el;
  };

  // preload image helper
  const preloadImage = (src?: string | null) =>
    new Promise<void>((resolve) => {
      if (!src) return resolve();
      const img = new window.Image();
      img.src = src;
      if (img.complete) return resolve();
      img.onload = () => resolve();
      img.onerror = () => resolve();
    });

  // initial set: hide all letters/icons, show current bg
  useEffect(() => {
    // set initial bg opacities
    bgRef.current.forEach((bgEl, i) => {
      if (!bgEl) return;
      gsap.set(bgEl, { opacity: i === index ? 1 : 0 });
    });

    // hide all letters/icons initially
    slidesRef.current.forEach((slide) => {
      if (!slide) return;
      const letters = slide.querySelectorAll("h1 span");
      const icon = slide.querySelector(".icon");
      if (letters && letters.length) gsap.set(letters, { y: 50, opacity: 0 });
      if (icon) gsap.set(icon, { scale: 0, opacity: 0 });
    });

    // animate the first slide in immediately
    animateIn(index).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // animation helpers (return promises so we can sequence)
  const animateOut = (idx: number) =>
    new Promise<void>((resolve) => {
      const slide = slidesRef.current[idx];
      if (!slide) return resolve();
      const letters = Array.from(slide.querySelectorAll("h1 span"));
      const icon = slide.querySelector(".icon");
      const tl = gsap.timeline({
        defaults: { ease: "power2.in" },
        onComplete: () => resolve(),
      });

      if (letters.length) {
        tl.to(
          letters,
          { y: -30, opacity: 0, stagger: 0.03, duration: 0.28 },
          0
        );
      }
      if (icon) {
        tl.to(icon, { scale: 0, opacity: 0, duration: 0.28 }, 0);
      }
      // if nothing to animate, resolve immediately
      if (!letters.length && !icon) resolve();
    });

  const animateIconQuick = (idx: number) =>
    new Promise<void>((resolve) => {
      const slide = slidesRef.current[idx];
      if (!slide) return resolve();
      const icon = slide.querySelector(".icon");
      if (!icon) return resolve();
      gsap.set(icon, { scale: 0, opacity: 0 });
      gsap.to(icon, {
        scale: 1,
        opacity: 1,
        duration: 0.35,
        ease: "back.out(1.7)",
        onComplete: () => resolve(),
      });
    });

  const animateLettersIn = (idx: number) =>
    new Promise<void>((resolve) => {
      const slide = slidesRef.current[idx];
      if (!slide) return resolve();
      const letters = Array.from(slide.querySelectorAll("h1 span"));
      if (!letters.length) return resolve();
      // ensure starting state
      gsap.set(letters, { y: 50, opacity: 0 });
      gsap.to(letters, {
        y: 0,
        opacity: 1,
        stagger: 0.07,
        duration: 0.45,
        ease: "power2.out",
        onComplete: () => resolve(),
      });
    });

  const animateIn = async (idx: number) => {
    // icon first, then letters
    await animateIconQuick(idx);
    await animateLettersIn(idx);
  };

  // background crossfade
  const crossfadeBg = (from: number, to: number) =>
    new Promise<void>((resolve) => {
      const fromEl = bgRef.current[from];
      const toEl = bgRef.current[to];
      if (!toEl) {
        // if target missing, just hide the previous
        if (fromEl) gsap.to(fromEl, { opacity: 0, duration: 0.4 });
        return resolve();
      }
      // ensure toEl exists and bring opacity to 1
      // fade out previous and fade in next
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: () => resolve(),
      });
      tl.to(fromEl, { opacity: 0, duration: 0.45 }, 0);
      tl.to(toEl, { opacity: 1, duration: 0.5 }, 0);
    });

  // main navigation handler
  const goToIndex = async (newIndex: number) => {
    if (isAnimating || newIndex === index) return;
    setIsAnimating(true);

    const prev = index;
    prevIndexRef.current = prev;

    try {
      // 1) animate out prev foreground
      await animateOut(prev);

      // 2) set new index (renders new foreground); it will have letters/icon hidden from initial setup
      setIndex(newIndex);

      // small tick to ensure DOM updated
      await new Promise((r) =>
        requestAnimationFrame(() => requestAnimationFrame(r))
      );

      // 3) show new icon quickly
      await animateIconQuick(newIndex);

      // 4) ensure background is preloaded before crossfade to avoid black flash
      await preloadImage(characters[newIndex]?.bgImageUrl ?? null);

      // 5) crossfade bg (previous -> new)
      await crossfadeBg(prev, newIndex);

      // 6) animate letters in
      await animateLettersIn(newIndex);
    } catch (err) {
      // swallow and continue, but ensure UI not stuck
      // console.error(err);
    } finally {
      setIsAnimating(false);
    }
  };

  const nextSlide = () => goToIndex((index + 1) % characters.length);
  const prevSlide = () =>
    goToIndex((index - 1 + characters.length) % characters.length);

  if (!characters || characters.length === 0) {
    return (
      <section className="w-full h-[90vh] flex items-center justify-center">
        <p className="text-white">No heroines yet</p>
      </section>
    );
  }

  console.log("characters", characters);

  return (
    <section className="relative w-full h-[100vh] overflow-hidden">
      {/* Background layer (all mounted, controlled via bgRef opacities) */}
      {/* Background layer (all mounted, GSAP controls opacity) */}
      <div className="absolute inset-0 z-1">
        {characters.map((char, i) => (
          <div
            key={`bg-${char.id}`}
            ref={(el) => setBgRef(el, i)}
            className="absolute inset-0"
          >
            <Image
              src={char.bgImageUrl ?? "/default.jpg"}
              alt={`${char.name} background`}
              fill
              priority={i === 0}
              className="object-cover brightness-[0.55] transition-opacity duration-500"
              style={{ opacity: i === index ? 1 : 0 }}
            />
          </div>
        ))}
      </div>

      <div className="relative w-full h-full flex items-center justify-center">
        {characters.map((char, i) => (
          <div
            key={`slide-${char.id}`}
            ref={(el) => setSlideRef(el, i)}
            className={`absolute inset-0 flex flex-col justify-center items-center transition-opacity duration-300 ${
              i === index
                ? "pointer-events-auto z-10"
                : "pointer-events-none z-0"
            }`}
            aria-hidden={i === index ? "false" : "true"}
          >
            <div className="text-center relative z-20 px-6">
              <h1
                className={`${orbitron.className} text-5xl md:text-7xl font-bold tracking-widest uppercase mb-6`}
                style={{ lineHeight: 1 }}
              >
                {char.name.split("").map((letter, idx) => (
                  <span
                    key={idx}
                    className={`inline-block ${
                      letter === " " ? "w-6 md:w-8" : ""
                    }`}
                  >
                    {letter === " " ? "\u00A0" : letter}
                  </span>
                ))}
              </h1>

              <div className="icon w-32 h-32 mx-auto">
                <Image
                  src={char.imageUrl ?? "/fallback-avatar.png"}
                  alt={`${char.name} icon`}
                  width={128}
                  height={128}
                  className="rounded-full border-4 border-white shadow-lg object-cover"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="absolute bottom-10 left-0 right-0 flex justify-center gap-6 z-30">
        <button
          onClick={prevSlide}
          disabled={isAnimating}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 transition rounded-full uppercase text-sm tracking-wider disabled:opacity-50"
        >
          Prev Heroine
        </button>

        <button
          onClick={nextSlide}
          disabled={isAnimating}
          className="px-6 py-3 bg-white/10 hover:bg-white/20 transition rounded-full uppercase text-sm tracking-wider disabled:opacity-50"
        >
          Next Heroine
        </button>
      </div>
    </section>
  );
}
