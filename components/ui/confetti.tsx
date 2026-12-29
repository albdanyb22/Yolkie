"use client";

import { useRef, type CSSProperties } from "react";
import "./confetti.css";

const PIECE_COUNT = 28;

const COLORS = [
  "var(--color-accent-default)",
  "var(--color-action-primary)",
  "var(--color-icon-success)",
  "var(--color-icon-info)",
  "var(--color-icon-warning)",
  "var(--color-icon-brand)",
];

type Piece = { left: number; drift: number; spin: number; delay: number; color: string };

const PIECES: Piece[] = Array.from({ length: PIECE_COUNT }, (_, index) => ({
  left: (index * 37) % 100,
  drift: ((index * 53) % 41) - 20,
  spin: 360 + ((index * 97) % 540),
  delay: ((index * 29) % 30) / 100,
  color: COLORS[index % COLORS.length],
}));

/** One-shot confetti burst over the viewport. Remount with a new `key` to play it again. */
export function Confetti({ onDone }: { onDone?: () => void }) {
  const ended = useRef(0);

  return (
    <div
      className="ds-confetti"
      aria-hidden="true"
      onAnimationEnd={() => {
        ended.current += 1;
        if (ended.current === PIECE_COUNT) onDone?.();
      }}
    >
      {PIECES.map((piece, index) => (
        <span
          key={index}
          className="ds-confetti-piece"
          style={
            {
              left: `${piece.left}%`,
              background: piece.color,
              animationDelay: `calc(var(--motion-duration-celebrate) * ${piece.delay})`,
              "--confetti-drift": `${piece.drift}vw`,
              "--confetti-spin": `${piece.spin}deg`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
