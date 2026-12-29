"use client";

import type { ReactNode } from "react";
import { ChatList } from "./chats-screen";

export function ChatColumns({ selected, children }: { selected: string; children: ReactNode }) {
  return (
    <div className="chat-columns">
      <ChatList selected={selected} />
      <div className="chat-main">{children}</div>
    </div>
  );
}
