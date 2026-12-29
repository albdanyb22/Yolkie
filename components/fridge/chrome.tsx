"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type ChromeValue = {
  actions: ReactNode;
  setActions: (node: ReactNode) => void;
};

const ChromeContext = createContext<ChromeValue>({
  actions: null,
  setActions: () => undefined,
});

export function ChromeProvider({ children }: { children: ReactNode }) {
  const [actions, setActions] = useState<ReactNode>(null);
  const value = useMemo(() => ({ actions, setActions }), [actions]);
  return <ChromeContext.Provider value={value}>{children}</ChromeContext.Provider>;
}

export function useChrome(): ChromeValue {
  return useContext(ChromeContext);
}
