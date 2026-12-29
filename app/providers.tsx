"use client";

import { Suspense, type ReactNode } from "react";
import { AppChrome } from "../components/fridge/app-shell";
import { ChromeProvider } from "../components/fridge/chrome";
import { NotificationToastHost } from "../components/fridge/notification-toast";
import { FridgeProvider } from "../lib/fridge/store";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <FridgeProvider>
      <ChromeProvider>
        <Suspense fallback={children}>
          <AppChrome>{children}</AppChrome>
        </Suspense>
        <NotificationToastHost />
      </ChromeProvider>
    </FridgeProvider>
  );
}
