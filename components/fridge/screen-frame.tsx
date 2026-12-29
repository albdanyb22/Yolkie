"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type UIEvent } from "react";
import { usePathname } from "next/navigation";

const scrolls = new Map<string, number>();

export function ScreenFrame({
  header,
  footer,
  children,
  scroll = true,
  scrollKey,
  overlay = false,
  solid = false,
}: {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  scroll?: boolean;
  scrollKey?: string;
  overlay?: boolean;
  solid?: boolean;
}) {
  const path = usePathname();
  const key = scrollKey ?? path;
  const scroller = useRef<HTMLDivElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const footerRef = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [headerInFlow, setHeaderInFlow] = useState(false);

  useLayoutEffect(() => {
    const node = scroller.current;
    if (!node || !scroll) return;
    const saved = scrolls.get(key) ?? 0;
    node.scrollTop = saved;
    setScrolled(saved > 0);
  }, [key, scroll]);

  useEffect(() => {
    function measure() {
      const limit = window.innerHeight * 0.25;
      const headerHeight = headerRef.current?.offsetHeight ?? 0;
      const footerHeight = footerRef.current?.offsetHeight ?? 0;
      document.documentElement.style.setProperty("--screen-header", `${headerHeight}px`);
      document.documentElement.style.setProperty("--screen-footer", `${footerHeight}px`);
      setHeaderInFlow(headerHeight > limit);
    }
    measure();
    const observer = new ResizeObserver(measure);
    if (headerRef.current) observer.observe(headerRef.current);
    if (footerRef.current) observer.observe(footerRef.current);
    return () => observer.disconnect();
  }, [header, overlay, solid]);

  function onScroll(event: UIEvent<HTMLDivElement>) {
    const node = event.currentTarget;
    scrolls.set(key, node.scrollTop);
    setScrolled(node.scrollTop > 0);
  }

  const headerNode = header ? (
    <div
      ref={headerRef}
      className="screen-header"
      data-scrolled={!overlay && scrolled ? "true" : "false"}
      style={{
        viewTransitionName: "screen-header",
        flexShrink: 0,
        zIndex: 2,
        background: overlay ? (solid || scrolled ? "var(--color-background-surface)" : "transparent") : "var(--color-background-canvas)",
        ...(overlay
          ? { position: "absolute", top: 0, right: 0, left: 0 }
          : null),
      }}
    >
      {header}
    </div>
  ) : null;

  return (
    <div className="screen-frame" style={{ display: "flex", flexDirection: "column", overflow: "hidden", position: "relative", background: "var(--color-background-canvas)", color: "var(--color-text-primary)", fontFamily: "var(--font-jakarta), sans-serif" }}>
      {headerInFlow ? null : headerNode}
      <div
        ref={scroller}
        className="screen-main"
        onScroll={scroll ? onScroll : undefined}
        style={{
          viewTransitionName: "screen-main",
          flex: 1,
          minHeight: 0,
          overflowY: scroll ? "auto" : "hidden",
          display: scroll ? "block" : "flex",
          flexDirection: "column",
          scrollPaddingTop: "var(--screen-header)",
          scrollPaddingBottom: "var(--screen-footer)",
        }}
      >
        {headerInFlow ? headerNode : null}
        {children}
      </div>
      {footer ? (
        <div
          ref={footerRef}
          style={{
            flexShrink: 0,
            maxHeight: "25dvh",
            overflowY: "auto",
            paddingBottom: "env(safe-area-inset-bottom)",
            background: "var(--color-background-canvas)",
          }}
        >
          {footer}
        </div>
      ) : null}
    </div>
  );
}
