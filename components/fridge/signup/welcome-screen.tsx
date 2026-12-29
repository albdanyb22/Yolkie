"use client";

import { go } from "../../../lib/fridge/navigate";
import { Button } from "../../ui/button";
import { SignupFooter, YolkyLogo, signupPage } from "./shell";

export function WelcomeScreen() {
  return (
    <div className="signup-page" style={signupPage}>
      <div className="signup-stage">
      <div className="signup-column" data-width="welcome">
      <main className="signup-welcome">
        <YolkyLogo large />
        <span className="signup-mascot">
          <span
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "50%",
              bottom: "12%",
              width: "46%",
              height: "var(--spacing-16)",
              transform: "translateX(-50%)",
              borderRadius: "var(--radius-pill)",
              background: "var(--color-text-primary)",
              opacity: "var(--opacity-20)",
              filter: "blur(var(--spacing-8))",
            }}
          />
          <img src="/brand/yolky-joy.png" alt="" width={1254} height={1254} style={{ position: "relative", width: "100%", height: "auto" }} />
        </span>
        <div>
          <h1 style={{ margin: 0, fontSize: "var(--font-size-30)", fontWeight: "var(--font-weight-semibold)", lineHeight: 1.18 }}>
            Use what you have.
            <br />
            Share what you can&apos;t.
          </h1>
          <p style={{ margin: "var(--space-stack-lg) 0 0", fontSize: "var(--font-size-body-base)", lineHeight: 1.4 }}>
            Know what&apos;s in your fridge, use it before it goes off, and pass on what you won&apos;t eat to neighbors nearby.
          </p>
        </div>
      </main>
      <SignupFooter>
        <Button variant="Primary" size="LG" label="Get started" onClick={() => go("/onboarding/name")} />
        <Button variant="Secondary" size="LG" label="I already have an account" onClick={() => go("/login")} />
        <p style={{ margin: 0, fontSize: "var(--font-size-body-xs)" }}>Takes about a minute.</p>
      </SignupFooter>
      </div>
      </div>
    </div>
  );
}
