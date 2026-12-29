/** Yolky search glyph. The SVG keeps its 16×16 root; the slot scales around it. */
export function ButtonIcon({ size }: { size: string }) {
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-block",
        width: size,
        height: size,
        flexShrink: 0,
        backgroundColor: "currentColor",
        maskImage: "url(/brand/button-icon.svg)",
        WebkitMaskImage: "url(/brand/button-icon.svg)",
        maskRepeat: "no-repeat",
        maskPosition: "center",
        maskMode: "alpha",
        WebkitMaskSize: "contain",
        maskSize: "contain",
      }}
    />
  );
}
