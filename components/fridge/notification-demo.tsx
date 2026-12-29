"use client";

import { DEMO_ACTIONS, demoDraft, type DemoAction } from "../../lib/fridge/notifications";
import { useFridge } from "../../lib/fridge/store";
import { Button } from "../ui/button";
import { BottomSheet } from "../ui/bottom-sheet";
import { SheetOverlay } from "./sheet-overlay";

export function NotificationDemo({ onClose }: { onClose: () => void }) {
  const { addNotification } = useFridge();
  function fire(kind: DemoAction) {
    addNotification(demoDraft(kind));
  }
  return (
    <SheetOverlay onClose={onClose}>
      {(close) => (
        <BottomSheet title="Notification demo" onClose={close} footer={<></>}>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
            {DEMO_ACTIONS.map((action) => (
              <Button key={action.id} variant="Secondary" size="SM" label={action.label} onClick={() => fire(action.id)} style={{ width: "100%" }} />
            ))}
          </div>
        </BottomSheet>
      )}
    </SheetOverlay>
  );
}
