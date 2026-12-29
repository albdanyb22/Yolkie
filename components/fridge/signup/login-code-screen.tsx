"use client";

import { useEffect, useState } from "react";
import { go } from "../../../lib/fridge/navigate";
import { CODE_LENGTH, RESEND_SECONDS, codeRejected, maskPeru } from "../../../lib/fridge/signup";
import { useFridge } from "../../../lib/fridge/store";
import { Button } from "../../ui/button";
import { CodeInput } from "./code-input";
import { QuestionScreen, SignupFooter } from "./shell";

export function LoginCodeScreen() {
  const { draft, loginReturning } = useFridge();
  const [code, setCode] = useState("");
  const [rejected, setRejected] = useState(false);
  const [seconds, setSeconds] = useState(RESEND_SECONDS);
  const ready = code.length === CODE_LENGTH;
  const phone = maskPeru(draft.phone || "+51 987 654 321");

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setTimeout(() => setSeconds((current) => current - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [seconds]);

  function submit() {
    if (!ready) return;
    if (codeRejected(code)) {
      setRejected(true);
      return;
    }
    loginReturning(draft.phone || "+51 987 654 321");
    go("/fridge");
  }

  const clock = `0:${String(seconds).padStart(2, "0")}`;
  const note = rejected ? "That code didn't work. Check it and try again." : ready ? "" : "Enter all 6 digits to continue.";

  return (
    <QuestionScreen
      backHref="/login"
      column="narrow"
      title="Enter the code we sent"
      helper={`Sent by text to ${phone}.`}
      footer={
        <SignupFooter>
          {note ? (
            <p role={rejected ? "alert" : undefined} style={{ margin: 0, fontSize: "var(--font-size-body-xs)" }}>
              {note}
            </p>
          ) : null}
          <Button variant="Primary" size="LG" label="Log in" disabled={!ready} onClick={submit} />
        </SignupFooter>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
        <CodeInput
          value={code}
          invalid={rejected}
          onChange={(next) => {
            setCode(next);
            setRejected(false);
          }}
        />
        {seconds > 0 ? (
          <p style={{ margin: 0, fontSize: "var(--font-size-body-sm)" }}>Didn&apos;t get it? Resend in {clock}</p>
        ) : (
          <Button variant="Link" size="SM" label="Resend code" onClick={() => setSeconds(RESEND_SECONDS)} />
        )}
      </div>
    </QuestionScreen>
  );
}
