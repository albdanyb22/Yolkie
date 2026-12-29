"use client";

import { useState } from "react";
import { go } from "../../../lib/fridge/navigate";
import { formatPeru, peruValid } from "../../../lib/fridge/signup";
import { useFridge } from "../../../lib/fridge/store";
import { Button } from "../../ui/button";
import { TextField } from "../../ui/text-field";
import { QuestionScreen, SignupFooter } from "./shell";

export function LoginScreen() {
  const { draft, patchDraft } = useFridge();
  const [phone, setPhone] = useState(draft.phone);
  const [touched, setTouched] = useState(false);
  const valid = peruValid(phone);
  const showError = touched && !valid;

  function send() {
    if (!valid) {
      setTouched(true);
      return;
    }
    patchDraft({ phone: formatPeru(phone) });
    go("/login/code");
  }

  return (
    <QuestionScreen
      backHref="/welcome"
      column="narrow"
      title="Welcome back"
      helper="Log in with the phone number you signed up with."
      footer={
        <SignupFooter>
          <Button variant="Primary" size="LG" label="Send code" disabled={!valid} onClick={send} />
          <Button variant="Link" size="SM" label="New here? Create an account" onClick={() => go("/onboarding/name")} />
        </SignupFooter>
      }
    >
      <TextField
        size="LG"
        label="Phone number"
        value={phone || "+51 "}
        state={showError ? "Error" : "Default"}
        helperText={showError ? "Enter a 9-digit number after +51." : "We'll text you a 6-digit code."}
        onChange={(value) => setPhone(formatPeru(value))}
        onBlur={() => setTouched(true)}
      />
    </QuestionScreen>
  );
}
