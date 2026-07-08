"use client";

import { useMemo } from "react";

const HEARTS = ["💕", "💖", "🌸", "💗", "🤍", "🌷", "💞"];

export default function FloatingHearts() {
  const items = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 14 + Math.random() * 26,
        duration: 12 + Math.random() * 16,
        delay: Math.random() * 14,
        emoji: HEARTS[Math.floor(Math.random() * HEARTS.length)],
      })),
    []
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {items.map((it) => (
        <span
          key={it.id}
          className="heart-float"
          style={{
            left: `${it.left}%`,
            fontSize: `${it.size}px`,
            animationDuration: `${it.duration}s`,
            animationDelay: `${it.delay}s`,
          }}
        >
          {it.emoji}
        </span>
      ))}
    </div>
  );
}
