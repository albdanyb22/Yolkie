import { Badge } from "../ui/badge";
import type { CaptureRow } from "../../lib/fridge/capture";

export function CaptureFrame({
  rows,
  src = "/fridge/snap.jpg",
  dim = false,
  boxes = 0,
  fill = false,
  activeId,
  onMarker,
  onMarkerHover,
}: {
  rows: CaptureRow[];
  src?: string;
  dim?: boolean;
  boxes?: number;
  fill?: boolean;
  activeId?: string;
  onMarker?: (id: string) => void;
  onMarkerHover?: (id?: string) => void;
}) {
  const placed = rows.filter((row) => row.box);
  return (
    <div style={{ position: "relative", width: "100%", height: fill ? "100%" : undefined, aspectRatio: fill ? undefined : "var(--ratio-media)", overflow: "hidden", background: "var(--color-background-muted)" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img alt="" src={src} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      {dim ? (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            background: "color-mix(in srgb, var(--color-background-inverse) calc(var(--opacity-scrim) * 100%), transparent)",
          }}
        />
      ) : null}
      {placed.slice(0, boxes).map((row) => (
        <span
          key={`${row.id}-box`}
          aria-hidden="true"
          style={{
            position: "absolute",
            left: `${row.box?.x}%`,
            top: `${row.box?.y}%`,
            width: `${row.box?.w}%`,
            height: `${row.box?.h}%`,
            boxSizing: "border-box",
            border: `${activeId === row.id ? "var(--border-emphasis)" : "var(--border-hairline)"} solid ${activeId === row.id ? "var(--color-border-brand)" : "var(--color-text-inverse)"}`,
            borderRadius: "var(--radius-control)",
          }}
        />
      ))}
      {boxes > 0
        ? placed.slice(0, boxes).map((row) => (
            <button
              key={`${row.id}-mark`}
              type="button"
              aria-hidden="true"
              tabIndex={-1}
              onClick={onMarker ? () => onMarker(row.id) : undefined}
              onMouseEnter={onMarkerHover ? () => onMarkerHover(row.id) : undefined}
              onMouseLeave={onMarkerHover ? () => onMarkerHover(undefined) : undefined}
              style={{
                position: "absolute",
                left: `calc(${row.box?.x}% + var(--space-inset-sm))`,
                top: `calc(${row.box?.y}% + var(--space-inset-sm))`,
                padding: 0,
                border: "none",
                background: "transparent",
              }}
            >
              <Badge tone="Neutral" emphasis="Solid" label={String(row.marker)} />
            </button>
          ))
        : null}
    </div>
  );
}
