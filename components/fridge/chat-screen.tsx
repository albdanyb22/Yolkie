"use client";

import { useEffect, useRef, useState } from "react";
import { isWideLayout, useLayoutMode } from "../../lib/fridge/layout";
import { go, goReplace } from "../../lib/fridge/navigate";
import { giverReplies, pointsFor, present, receiverReplies, type ChatDialog, type ChatMessage, type Thread } from "../../lib/fridge/chat";
import { useFridge } from "../../lib/fridge/store";
import { Banner } from "../ui/banner";
import { Button } from "../ui/button";
import { Toast } from "../ui/toast";
import { ChatColumns } from "./chat-columns";
import { ChatAppBar, ClosedNote, Composer, PickupCard, PromptCard, QuickRow, Transcript } from "./chat-bits";
import { ChatDialogs, ChatMenu, ConfirmSheet, HandoffScreen, ReportView } from "./chat-overlays";

type Toggle = "auto" | "open" | "closed" | "off";

export function ChatScreen({ threadId, state }: { threadId: string; state?: string }) {
  const store = useFridge();
  const live = store.threads.find((thread) => thread.id === threadId);
  if (!live) return <Missing />;
  return <ChatThread live={live} state={state} />;
}

function Missing() {
  return (
    <main style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", justifyContent: "center", gap: "var(--space-stack-md)", padding: "var(--space-inset-lg)", background: "var(--color-background-canvas)" }}>
      <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)", color: "var(--color-text-primary)" }}>This chat is not here.</h1>
      <Button variant="Primary" size="MD" label="Back to chats" onClick={() => go("/chats")} />
    </main>
  );
}

function ChatThread({ live, state }: { live: Thread; state?: string }) {
  const { threads, sendChat, retryChat, flushChat, markHanded, remindNeighbor, offerToNext, removeChatPost, cancelChat, confirmChat, clearChatUnread, noteLeftChat } = useFridge();
  const view = present(live, state);
  const { thread, flags } = view;
  const [seen, setSeen] = useState(state);
  const [menu, setMenu] = useState<Toggle>("auto");
  const [dialog, setDialog] = useState<Toggle | ChatDialog>("auto");
  const [sheet, setSheet] = useState<Toggle>("auto");
  const [report, setReport] = useState<Toggle | "list" | "received">("auto");
  const [reason, setReason] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [away, setAway] = useState(flags.scrolled);
  const [online, setOnline] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);
  const wide = isWideLayout(useLayoutMode());
  const phaseRef = useRef(live.phase);
  const noteRef = useRef(noteLeftChat);
  const clearRef = useRef(clearChatUnread);
  phaseRef.current = live.phase;
  noteRef.current = noteLeftChat;
  clearRef.current = clearChatUnread;

  if (seen !== state) {
    setSeen(state);
    setMenu("auto");
    setDialog("auto");
    setSheet("auto");
    setReport("auto");
    setAway(flags.scrolled);
  }

  useEffect(() => {
    clearRef.current(live.id);
  }, [live.id, live.unread, live.messages.length]);

  useEffect(() => {
    const id = live.id;
    return () => {
      if (phaseRef.current === "waiting") noteRef.current(id);
    };
  }, [live.id]);

  useEffect(() => {
    const onOnline = () => {
      setOnline(true);
      flushChat(live.id);
    };
    const onOffline = () => setOnline(false);
    setOnline(navigator.onLine);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, [flushChat, live.id]);

  useEffect(() => {
    if (flags.keyboard) inputRef.current?.focus();
  }, [flags.keyboard]);

  const menuOpen = menu === "auto" ? flags.overflow : menu === "open";
  const dialogOpen = dialog === "auto" ? flags.dialog : dialog === "no-show" || dialog === "no-one" || dialog === "cancel" ? dialog : null;
  const sheetOpen = sheet === "auto" ? flags.sheet : sheet === "open";
  const reportView = report === "auto" ? flags.report : report === "list" || report === "received" ? report : null;
  const points = state === "handoff-confirmed" ? Math.max(40, pointsFor(threads)) : pointsFor(threads);

  function settle() {
    if (state) goReplace(`/chat/${live.id}`);
  }

  function send(text: string) {
    if (!text || flags.offline) return;
    sendChat(live.id, text, !online);
    setDraft("");
    setAway(false);
    settle();
  }

  function retry(message: ChatMessage) {
    if (live.messages.some((item) => item.id === message.id && item.failed)) retryChat(live.id, message.id);
    else sendChat(live.id, message.text, false);
    setAway(false);
    settle();
  }

  if (flags.showHandoff) {
    return <HandoffScreen neighbor={thread.neighbor} shortName={thread.shortName} points={points} onDone={() => go("/fridge")} />;
  }

  const replies = thread.role === "giver" ? giverReplies() : receiverReplies();
  const barTitle = reportView === "list" ? "Report a problem" : reportView === "received" ? "Report received" : thread.item;

  const conversation = (
    <div className="chat-screen" style={{ display: "flex", flexDirection: "column", overflow: "hidden", background: "var(--color-background-canvas)", fontFamily: "var(--font-jakarta), sans-serif", zoom: flags.large ? 1.25 : undefined }}>
      <div style={{ position: "relative", zIndex: 6, flexShrink: 0 }}>
        <ChatAppBar
          title={barTitle}
          image={reportView ? undefined : thread.image}
          neighbor={reportView ? undefined : thread.neighbor}
          handoffs={thread.handoffs}
          showHandoffs={!reportView && flags.handoffs}
          showBack={!wide}
          onBack={() => (reportView ? setReport("off") : go("/chats"))}
          onMore={reportView ? undefined : () => setMenu(menuOpen ? "closed" : "open")}
        />
        {menuOpen ? (
          <ChatMenu
            role={thread.role}
            wide={wide}
            onPickedUp={flags.closedFooter ? undefined : () => { setMenu("closed"); setSheet("open"); }}
            onHanded={() => { setMenu("closed"); markHanded(live.id); settle(); }}
            onNoShow={() => { setMenu("closed"); setDialog(live.hasNext ? "no-show" : "no-one"); }}
            onCancel={() => { setMenu("closed"); setDialog("cancel"); }}
            onReport={() => { setMenu("closed"); setReport("list"); }}
          />
        ) : null}
      </div>
      {reportView ? (
        <ReportView
          mode={reportView}
          reason={reason}
          onReason={setReason}
          onSend={() => { setReport("received"); setReason(null); }}
          onCancel={() => setReport("off")}
          onBack={() => setReport("off")}
        />
      ) : (
        <>
          {flags.offline || !online ? <div style={{ flexShrink: 0 }}><Banner tone="Info" message="You're offline. Messages will send when you're back." showAction={false} showClose={false} /></div> : null}
          {flags.toast ? <div style={{ flexShrink: 0, padding: "var(--space-inset-md) var(--space-inset-md) 0" }}><Toast tone="Info" title={`Thanks. ${thread.neighbor} got 10 points.`} showBody={false} showAction={false} showClose={false} /></div> : null}
          <div style={{ flexShrink: 0 }}>
            <PickupCard thread={thread} flags={flags} onMaps={() => window.open(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(thread.address)}`, "_blank", "noopener,noreferrer")} />
          </div>
          <Transcript messages={thread.messages} neighbor={thread.neighbor} onRetry={retry} away={away} onAway={setAway} onJump={() => setAway(false)}>
            {flags.showRemind || flags.showConfirm ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
                {flags.showRemind ? <PromptCard title={`Still waiting for ${thread.neighbor}`} body="If she doesn't answer by tomorrow at 9:00 pm, we'll confirm the handoff and add your 10 points." action={`Remind ${thread.neighbor}`} onAction={() => { remindNeighbor(live.id); settle(); }} /> : null}
                {flags.showConfirm ? <PromptCard title={`Did you get the ${thread.shortName}?`} body="Confirm once you have the food." action="Yes, I got it" onAction={() => setSheet("open")} /> : null}
              </div>
            ) : null}
          </Transcript>
          {flags.showComposer && !flags.keyboard ? <QuickRow labels={replies} onPick={send} /> : null}
          {flags.showComposer ? <Composer value={draft} onChange={setDraft} onSend={() => send(draft.trim())} blocked={flags.offline} inputRef={inputRef} /> : null}
          {flags.closedFooter ? <ClosedNote /> : null}
        </>
      )}
      {dialogOpen ? (
        <ChatDialogs
          kind={dialogOpen}
          thread={thread}
          onOffer={() => { setDialog("off"); offerToNext(live.id); settle(); }}
          onKeep={() => { setDialog("off"); settle(); }}
          onRemove={() => { setDialog("off"); removeChatPost(live.id); settle(); }}
          onCancelPickup={() => { setDialog("off"); cancelChat(live.id); settle(); }}
        />
      ) : null}
      {sheetOpen ? (
        <ConfirmSheet
          modal={wide}
          neighbor={thread.neighbor}
          onClose={() => setSheet("closed")}
          onOk={() => { setSheet("closed"); confirmChat(live.id); settle(); }}
          onReport={() => { setSheet("closed"); setReport("list"); }}
        />
      ) : null}
    </div>
  );

  if (!wide) return conversation;
  return <ChatColumns selected={live.id}>{conversation}</ChatColumns>;
}
