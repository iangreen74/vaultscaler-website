"use client";

// The game's pictures in the hero, changing slowly (a crossfade every seven seconds; still when the visitor asks for less
// motion). They come only from lib/game-pictures.json, built from the pictures Ian has ticked in the game studio.
import { useEffect, useState } from "react";
import list from "@/lib/game-pictures.json";

const GAME_PICTURES = list.pictures;

export default function GamePictures() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || GAME_PICTURES.length < 2) return;
    const t = setInterval(() => setI((n) => (n + 1) % GAME_PICTURES.length), 7000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="game-pictures" aria-hidden="true">
      {GAME_PICTURES.map((p, n) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={p.id} src={p.src} alt="" className={n === i ? "on" : ""} loading={n === 0 ? "eager" : "lazy"} />
      ))}
      <div className="game-pictures-shade" />
    </div>
  );
}
