"use client";

import { useState } from "react";
import { newPostsDescription, shoppingLine } from "../../lib/fridge/account";
import { useFridge } from "../../lib/fridge/store";
import { Banner } from "../ui/banner";
import { Dialog } from "../ui/dialog";
import { Switch } from "../ui/switch";
import { AccountFrame, AccountSection, NOT_DESIGNED, Scrim, SettingsButton, SubBar } from "./account-bits";

export function NotificationsScreen() {
  const { settings, patchSettings, setNotice } = useFridge();
  const [ask, setAsk] = useState(false);
  const soon = () => setNotice(NOT_DESIGNED, "Info");
  return (
    <AccountFrame header={<SubBar title="Notifications" />}>
      <main style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-lg)", padding: "var(--space-inset-sm) var(--space-inset-md) var(--space-inset-lg)" }}>
        {settings.notificationsOn ? null : (
          <Banner
            tone="Info"
            contained
            showClose={false}
            message="Notifications are off on this device."
            actionLabel="Turn on"
            actionVariant="Link"
            onAction={() => patchSettings({ notificationsOn: true })}
          />
        )}
        <AccountSection title="Fridge">
          <Switch selection={settings.digestOn ? "On" : "Off"} label="Daily digest" description="One summary of what needs attention. Never one alert per item." showDescription onChange={(on) => patchSettings({ digestOn: on })} />
          <SettingsButton title="Digest time" supporting={settings.digestTime} onClick={soon} />
        </AccountSection>
        <AccountSection title="Sharing">
          <Switch selection={settings.newPostsOn ? "On" : "Off"} label="New posts nearby" description={newPostsDescription(settings)} showDescription onChange={(on) => patchSettings({ newPostsOn: on })} />
          <Switch selection={settings.requestsOn ? "On" : "Off"} label="Requests and messages" description="When a neighbor asks for your food or writes to you." showDescription onChange={(on) => patchSettings({ requestsOn: on })} />
        </AccountSection>
        <AccountSection title="Shopping">
          <Switch
            selection={settings.supermarketOn ? "On" : "Off"}
            label="Supermarket reminder"
            description="Uses your location to remind you to snap your fridge after shopping."
            showDescription
            onChange={(on) => { if (on) setAsk(true); else patchSettings({ supermarketOn: false }); }}
          />
          <SettingsButton title="Shopping day" supporting={shoppingLine(settings)} onClick={soon} />
        </AccountSection>
      </main>
      {ask ? (
        <Scrim>
          <Dialog
            size="SM"
            title="Use your location?"
            body="This reminder uses your location after you leave a supermarket. This demo will not ask the browser."
            confirmLabel="Allow"
            cancelLabel="Not now"
            onConfirm={() => { patchSettings({ supermarketOn: true }); setAsk(false); }}
            onCancel={() => setAsk(false)}
          />
        </Scrim>
      ) : null}
    </AccountFrame>
  );
}
