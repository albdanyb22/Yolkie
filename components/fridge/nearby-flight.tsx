"use client";

import type { NearbyPost } from "../../lib/fridge/nearby";
import { Loader } from "../ui/loader";
import { FoodCard } from "./nearby-deck";

export type CardFlight = {
  post: NearbyPost;
  from: DOMRect;
  to: DOMRect;
  phase: "fly" | "load";
};

/** The accepted card shrinks onto the My Fridge tab, then becomes a loader. */
export function NearbyFlight({ flight, onLanded }: { flight: CardFlight; onLanded: () => void }) {
  const dx = flight.to.left + flight.to.width / 2 - (flight.from.left + flight.from.width / 2);
  const dy = flight.to.top + flight.to.height / 2 - (flight.from.top + flight.from.height / 2);
  const scale = flight.from.width === 0 ? 0.2 : flight.to.width / flight.from.width;

  if (flight.phase === "load") {
    return (
      <div style={{ position: "fixed", left: flight.to.left, top: flight.to.top, width: flight.to.width, height: flight.to.height, display: "grid", placeItems: "center", zIndex: 6, pointerEvents: "none" }}>
        <span className="ds-fade-in">
          <Loader scope="Inline" showLabel={false} label="Opening your request" />
        </span>
      </div>
    );
  }

  return (
    <div
      className="ds-card-to-tab"
      onAnimationEnd={(event) => {
        if (event.animationName === "ds-card-to-tab") onLanded();
      }}
      style={{
        position: "fixed",
        left: flight.from.left,
        top: flight.from.top,
        width: flight.from.width,
        height: flight.from.height,
        zIndex: 6,
        pointerEvents: "none",
        ["--fly-x" as string]: `${dx}px`,
        ["--fly-y" as string]: `${dy}px`,
        ["--fly-scale" as string]: String(scale),
      }}
    >
      <FoodCard post={flight.post} />
    </div>
  );
}
