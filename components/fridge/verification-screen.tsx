"use client";

import type { CSSProperties } from "react";
import { go } from "../../lib/fridge/navigate";
import { useFridge } from "../../lib/fridge/store";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { ListItem } from "../ui/list-item";
import { AccountFrame, AccountSection, SubBar } from "./account-bits";

const rowButton: CSSProperties = {
  display: "block",
  width: "100%",
  padding: 0,
  border: "none",
  background: "transparent",
  color: "inherit",
  font: "inherit",
  textAlign: "left",
  cursor: "pointer",
};

export function VerificationScreen({ state }: { state?: string }) {
  const { user, addProfilePhoto } = useFridge();
  const missing = state === "photo-missing" || !user.photoAdded;

  function addPhoto() {
    addProfilePhoto();
    go("/account");
  }

  return (
    <AccountFrame
      header={<SubBar title="Verification" />}
      footer={missing ? (
        <footer style={{ padding: "var(--space-inset-sm) var(--space-inset-md) var(--space-inset-lg)" }}>
          <Button variant="Primary" size="LG" label="Add a photo" onClick={addPhoto} style={{ width: "100%" }} />
        </footer>
      ) : undefined}
    >
        <main style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "var(--space-inset-sm) var(--space-inset-md) var(--space-inset-lg)" }}>
          <div style={{ alignSelf: "flex-start" }}>
            <Badge tone={missing ? "Warning" : "Success"} emphasis="Subtle" label={missing ? "Not verified yet" : "Verified neighbor"} />
          </div>
          {missing ? <MissingCopy /> : null}
          <AccountSection title="Steps">
            <div role="list">
              <ListItem lines="Two" state="Default" title="Phone number" supporting={user.phoneMasked} meta="Done" showAvatar={false} showChevron={false} />
            </div>
            {missing ? (
              <button type="button" onClick={addPhoto} style={rowButton}>
                <ListItem lines="Two" state="Default" title="Profile photo" supporting="A clear photo of your face" meta="To do" showAvatar={false} showChevron />
              </button>
            ) : (
              <div role="list">
                <ListItem lines="Two" state="Default" title="Profile photo" supporting="A clear photo of your face" meta="Done" showAvatar={false} showChevron={false} />
              </div>
            )}
          </AccountSection>
          <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>We never show your phone number to neighbors.</p>
        </main>
    </AccountFrame>
  );
}

function MissingCopy() {
  return (
    <>
      <h2 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", fontWeight: "var(--font-weight-semibold)" }}>Add a photo to get your badge</h2>
      <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>Verified neighbors show a badge on their posts and requests. Auto-accept only picks verified neighbors.</p>
    </>
  );
}
