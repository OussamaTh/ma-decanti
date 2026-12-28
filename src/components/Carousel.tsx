"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type CarouselSlide = { id: number; image: string; title: string; link: string };

export default function Carousel({ slides }: { slides: CarouselSlide[] }) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const touchStart = useRef<number | null>(null);

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Défilement automatique toutes les 5 secondes (mis en pause au survol)
  useEffect(() => {
    if (count < 2 || paused || reduceMotion) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % count), 5000);
    return () => clearInterval(timer);
  }, [count, paused, reduceMotion]);

  if (count === 0) return null;

  return (
    <div
      className="group relative aspect-[4/3] overflow-hidden rounded-2xl bg-glass sm:aspect-[16/8] lg:aspect-[16/7]"
      role="region"
      aria-roledescription="carrousel"
      aria-label="À la une"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStart.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        if (touchStart.current === null) return;
        const dx = e.changedTouches[0].clientX - touchStart.current;
        touchStart.current = null;
        if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      <div
        className="flex h-full transition-transform duration-700 ease-[cubic-bezier(.22,.8,.3,1)] motion-reduce:transition-none"
        style={{ transform: `translateX(-${index * 100}%)` }}
      >
        {slides.map((s, i) => {
          const active = i === index;
          const inner = (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={s.image}
                alt={s.title || `Image ${i + 1}`}
                draggable={false}
                loading={i === 0 ? "eager" : "lazy"}
                className={`h-full w-full object-cover transition-transform duration-[6000ms] ease-out motion-reduce:transition-none ${
                  active ? "scale-105" : "scale-100"
                }`}
              />
              {s.title && (
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 via-ink/30 to-transparent px-6 pb-8 pt-20 sm:px-10">
                  <p className="font-display text-2xl text-glass sm:text-4xl">{s.title}</p>
                </div>
              )}
            </>
          );
          const common = "relative block h-full w-full shrink-0 overflow-hidden";

          return (
            <div key={s.id} className={common} aria-hidden={!active} role="group" aria-roledescription="diapositive" aria-label={`${i + 1} sur ${count}`}>
              {s.link.startsWith("/") ? (
                <Link href={s.link} tabIndex={active ? 0 : -1} className={common}>{inner}</Link>
              ) : s.link ? (
                <a href={s.link} target="_blank" rel="noopener noreferrer" tabIndex={active ? 0 : -1} className={common}>{inner}</a>
              ) : (
                <div className={common}>{inner}</div>
              )}
            </div>
          );
        })}
      </div>

      {count > 1 && (
        <>
          <button
            onClick={() => go(index - 1)}
            aria-label="Image précédente"
            className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-glass/85 text-ink opacity-100 shadow transition hover:bg-glass sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            onClick={() => go(index + 1)}
            aria-label="Image suivante"
            className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-glass/85 text-ink opacity-100 shadow transition hover:bg-glass sm:opacity-0 sm:group-hover:opacity-100"
          >
            <ChevronRight size={20} />
          </button>

          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                onClick={() => go(i)}
                aria-label={`Aller à l’image ${i + 1}`}
                aria-current={i === index}
                className={`h-2 rounded-full bg-glass transition-all duration-300 ${i === index ? "w-6 opacity-100" : "w-2 opacity-60 hover:opacity-90"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
