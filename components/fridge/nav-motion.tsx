"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { bindNavigate, type NavOptions } from "../../lib/fridge/navigate";

type Method = "push" | "replace" | "back";
type Kind = "tab-forward" | "tab-back" | "fridge-tab" | "fade" | "fade-fast" | "root" | "step" | "step-back" | "push" | "pop" | "section";

const TAB_ORDER = ["/fridge", "/nearby", "/chats", "/account"];
const STEP_ORDER = ["/onboarding/name", "/onboarding/district", "/onboarding/shopping", "/onboarding/digest", "/onboarding/nearby", "/onboarding/notifications", "/onboarding/supermarket", "/onboarding/done"];
const FOCUS_AFTER: Kind[] = ["tab-forward", "tab-back", "fade-fast", "push", "step", "step-back", "root", "section"];
const SLIDE: Kind[] = ["tab-forward", "tab-back", "fade-fast", "push", "pop"];
const SHELL = ["/fridge", "/nearby", "/chats", "/chat", "/account", "/notifications", "/post", "/share", "/recipe", "/my-post"];
const ROUTE_WAIT_MS = 1000;

let returnFocus: HTMLElement | null = null;
let returnLabel: string | null = null;
let active: ViewTransition | null = null;

function pathOf(href: string) {
  return new URL(href, location.origin).pathname;
}

function here() {
  return `${location.pathname}${location.search}`;
}

/** Index of a main section in the Tab Bar, or -1 when the path is not a tab root. */
export function tabIndex(path: string) {
  return TAB_ORDER.indexOf(path);
}

export function navKind(from: string, to: string, back: boolean, options: NavOptions = {}): Kind {
  const fromPath = pathOf(from);
  const toPath = pathOf(to);
  if (back) return "pop";
  if (fromPath === "/fridge" && toPath === "/fridge") return "fridge-tab";
  const fromTab = tabIndex(fromPath);
  const toTab = tabIndex(toPath);
  if (fromTab >= 0 && toTab >= 0) {
    if (options.notification) return "fade-fast";
    return toTab > fromTab ? "tab-forward" : "tab-back";
  }
  if (fromPath === "/welcome" && (toPath.startsWith("/onboarding") || toPath.startsWith("/login"))) return "fade";
  if ((fromPath === "/onboarding/done" || fromPath.startsWith("/login")) && toPath === "/fridge") return "root";
  const fromStep = STEP_ORDER.indexOf(fromPath);
  const toStep = STEP_ORDER.indexOf(toPath);
  if (fromStep >= 0 && toStep >= 0) return toStep < fromStep ? "step-back" : "step";
  return "push";
}

function inShell(path: string) {
  const clean = pathOf(path);
  if (clean === "/capture/review") return true;
  return SHELL.some((prefix) => clean === prefix || clean.startsWith(`${prefix}/`));
}

/** Desktop and tablet keep the sidebar still. Only the content area dissolves. */
function sectionFade(from: string, to: string, back: boolean) {
  const mode = document.documentElement.dataset.layout;
  if (mode !== "tablet" && mode !== "desktop" && mode !== "wide") return false;
  if (!inShell(pathOf(from))) return false;
  if (!back && pathOf(from) === pathOf(to)) return false;
  return back || inShell(pathOf(to));
}

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function focusHeading() {
  const heading = [...document.querySelectorAll("h1")].find((node) => node instanceof HTMLElement && node.getClientRects().length > 0);
  if (!(heading instanceof HTMLElement)) return;
  if (!heading.hasAttribute("tabindex")) heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}

function restoreControl() {
  if (returnFocus?.isConnected) {
    returnFocus.focus({ preventScroll: true });
    return;
  }
  const name = returnLabel?.split(",")[0]?.trim();
  const match = name
    ? [...document.querySelectorAll("button")].find((button) => {
        const label = button.getAttribute("aria-label") ?? "";
        return label === returnLabel || label === name || label.startsWith(`${name},`);
      })
    : undefined;
  if (match) match.focus({ preventScroll: true });
  else focusHeading();
}

function settleFocus(kind: Kind) {
  if (kind === "pop") {
    restoreControl();
    return;
  }
  if (FOCUS_AFTER.includes(kind)) focusHeading();
}

/**
 * Resolves once the router has committed the new URL, so the view transition captures the new section.
 * Polls with timers because rendering (and requestAnimationFrame) is paused during a view transition update.
 */
function routeChange(target: string | null) {
  const start = here();
  const begun = performance.now();
  return new Promise<void>((resolve) => {
    const check = () => {
      const now = here();
      const done = target ? now === target : now !== start;
      if (done || performance.now() - begun > ROUTE_WAIT_MS) {
        window.setTimeout(resolve, 0);
        return;
      }
      window.setTimeout(check, 16);
    };
    check();
  });
}

function scrollSectionTop() {
  const scroller = document.querySelector(".screen-main");
  if (!(scroller instanceof HTMLElement) || scroller.scrollTop === 0) return;
  scroller.scrollTo({ top: 0, behavior: reducedMotion() ? "auto" : "smooth" });
}

export function NavMotion() {
  const router = useRouter();

  useEffect(() => {
    function syncViewport() {
      const viewport = window.visualViewport;
      if (!viewport) return;
      document.documentElement.style.setProperty("--vv-height", `${viewport.height}px`);
    }
    syncViewport();
    window.visualViewport?.addEventListener("resize", syncViewport);
    window.visualViewport?.addEventListener("scroll", syncViewport);
    return () => {
      window.visualViewport?.removeEventListener("resize", syncViewport);
      window.visualViewport?.removeEventListener("scroll", syncViewport);
    };
  }, []);

  useEffect(() => {
    function focusField(event: FocusEvent) {
      const target = event.target;
      if (!(target instanceof HTMLElement)) return;
      if (!target.closest("input, textarea, select")) return;
      window.setTimeout(() => target.scrollIntoView({ block: "nearest" }), 50);
    }
    document.addEventListener("focusin", focusField);
    return () => document.removeEventListener("focusin", focusField);
  }, []);

  useEffect(() => {
    const root = document.documentElement;

    function commit(href: string, method: Method) {
      if (method === "back") router.back();
      else if (method === "replace") router.replace(href);
      else router.push(href);
    }

    function navigate(href: string, method: Method, options: NavOptions = {}) {
      const back = method === "back";
      const from = here();
      const kind = navKind(from, back ? location.href : href, back, options);
      const resolved: Kind = SLIDE.includes(kind) && sectionFade(from, href, back) ? "section" : kind;
      if (kind === "push" && document.activeElement instanceof HTMLElement) {
        returnFocus = document.activeElement;
        returnLabel = document.activeElement.getAttribute("aria-label");
      }
      const url = new URL(href, location.origin);
      const target = back ? null : `${url.pathname}${url.search}`;
      active?.skipTransition();
      active = null;

      if (!back && pathOf(from) === pathOf(href)) {
        commit(href, method);
        routeChange(target).then(() => settleFocus(resolved));
        return;
      }

      if (reducedMotion() || typeof document.startViewTransition !== "function") {
        commit(href, method);
        routeChange(target).then(() => settleFocus(resolved));
        return;
      }

      root.dataset.nav = resolved;
      root.dataset.sliding = "true";
      const transition = document.startViewTransition(() => {
        commit(href, method);
        return routeChange(target);
      });
      active = transition;
      const finish = () => {
        if (active !== transition) return;
        active = null;
        delete root.dataset.sliding;
        delete root.dataset.nav;
        settleFocus(resolved);
      };
      transition.finished.then(finish, finish);
    }

    bindNavigate(navigate);

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest("a");
      if (!anchor || anchor.target || anchor.hasAttribute("download")) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) return;
      const url = new URL(anchor.href, location.origin);
      if (url.origin !== location.origin) return;
      event.preventDefault();
      const fromTab = tabIndex(location.pathname);
      if (fromTab >= 0 && fromTab === tabIndex(url.pathname) && anchor.closest("nav[aria-label='Primary']")) {
        scrollSectionTop();
        return;
      }
      navigate(`${url.pathname}${url.search}`, "push");
    }

    let startX = 0;
    let startY = 0;
    let tracking = false;

    function down(event: PointerEvent) {
      const pushed = tabIndex(location.pathname) < 0 && location.pathname !== "/welcome" && location.pathname !== "/splash" && !location.pathname.startsWith("/gallery");
      if (event.button !== 0 || event.clientX > 24 || !pushed) return;
      tracking = true;
      startX = event.clientX;
      startY = event.clientY;
    }

    function up(event: PointerEvent) {
      if (!tracking) return;
      tracking = false;
      const dx = event.clientX - startX;
      const dy = event.clientY - startY;
      if (dx < 80 || Math.abs(dy) > 60) return;
      navigate("", "back");
    }

    document.addEventListener("click", onClick, true);
    document.addEventListener("pointerdown", down);
    document.addEventListener("pointerup", up);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("pointerup", up);
    };
  }, [router]);

  return null;
}
