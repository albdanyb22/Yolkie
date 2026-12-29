"use client";

import { go, goBack } from "../../lib/fridge/navigate";
import { useEffect, useState } from "react";
import { distanceLabel, findPost, type NearbyPost } from "../../lib/fridge/nearby";
import { useFridge } from "../../lib/fridge/store";
import { ArrowLeftIcon, CloseIcon, EllipsisVerticalIcon, ShieldIcon, SpinnerIcon } from "../../lib/icons";
import { Avatar } from "../ui/avatar";
import { Banner } from "../ui/banner";
import { Button } from "../ui/button";
import { Chip } from "../ui/chip";
import { Dialog } from "../ui/dialog";
import { IconButton } from "../ui/icon-button";
import { Media } from "../ui/media";
import { MenuItem } from "../ui/menu-item";
import { Toast } from "../ui/toast";
import { PostReport } from "./post-report";
import { ScreenFrame } from "./screen-frame";

type Phase = "pick" | "sending" | "sent" | "accepted" | "reserved" | "expired" | "removed";

const PHOTO = "calc(var(--spacing-128) + var(--spacing-96) + var(--spacing-16))";

export function PostScreen({ postId, preview, panel = false }: { postId: string; preview?: string; panel?: boolean }) {
  const post = findPost(postId);
  const { requests, cancelled, sendRequest, cancelRequest } = useFridge();
  const request = requests.find((item) => item.id === postId);
  const seeded = postId === "pan-de-yema" && !cancelled.includes(postId);
  const [phase, setPhase] = useState<Phase>(() => startPhase(preview, request?.status, seeded));
  const [picked, setPicked] = useState<string | null>(preview === "error" ? (post?.windows[0] ?? null) : (request?.window ?? (seeded ? (post?.windows[0] ?? null) : null)));
  const [menu, setMenu] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [toast, setToast] = useState<string | null>(preview === "error" ? "Couldn't send your request. Try again." : null);

  useEffect(() => {
    if (preview) return;
    if (request?.status === "accepted" && phase === "sent") setPhase("accepted");
  }, [preview, request?.status, phase]);

  if (!post) {
    return (
      <main style={{ padding: "var(--space-inset-lg)", fontFamily: "var(--font-jakarta), sans-serif" }}>
        <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-sm)" }}>This post is not available.</h1>
      </main>
    );
  }

  if (reporting) {
    return (
      <PostReport
        post={post}
        onClose={() => setReporting(false)}
        onSent={() => {
          setReporting(false);
          setToast("Report sent");
        }}
      />
    );
  }

  const gone = phase === "expired" || phase === "removed";
  const windowLabel = picked ?? request?.window ?? post.windows[0];

  function submit() {
    if (!post || !picked) return;
    setPhase("sending");
    window.setTimeout(() => {
      sendRequest({
        id: post.id,
        name: post.name,
        giver: post.giver,
        image: post.image,
        window: picked,
        status: "sent",
        chatId: post.chatId,
        quantity: post.quantity,
        category: post.category,
        form: post.form,
      });
      setPhase("sent");
    }, 800);
  }

  function cancel() {
    cancelRequest(postId);
    setPhase("pick");
    setPicked(null);
    setConfirm(false);
  }

  return (
    <ScreenFrame
      header={
      <header style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "var(--space-inset-sm) var(--space-inset-md)" }}>
        <IconButton variant="Ghost" size="MD" aria-label={panel ? "Close" : "Back"} icon={panel ? <CloseIcon /> : <ArrowLeftIcon />} onClick={() => (panel ? goBack() : go("/nearby"))} />
        <IconButton variant="Ghost" size="MD" aria-label="More" icon={<EllipsisVerticalIcon />} onClick={() => setMenu(true)} />
        {menu ? (
          <>
            <button type="button" aria-label="Close menu" onClick={() => setMenu(false)} style={{ position: "fixed", inset: 0, border: "none", background: "transparent" }} />
            <div style={{ position: "absolute", top: "var(--spacing-48)", right: "var(--space-inset-md)", zIndex: 2, minWidth: "var(--spacing-128)", background: "var(--color-background-surface)", borderRadius: "var(--radius-card)", boxShadow: "var(--elevation-4)", padding: "var(--space-inset-xs)" }}>
              <MenuItem label="Report this post" onClick={() => { setMenu(false); setReporting(true); }} />
            </div>
          </>
        ) : null}
      </header>
      }
      footer={
      <footer style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)", borderTop: "var(--border-hairline) solid var(--color-border-subtle)", background: "var(--color-background-surface)", boxShadow: "var(--elevation-2)" }}>
        {!gone ? <p style={{ margin: 0, textAlign: "center", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>Only sealed or whole items, within their date.</p> : null}
        {phase === "pick" && !picked ? <p style={{ margin: 0, textAlign: "center", color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-xs)" }}>Pick a time to request</p> : null}
        <PostAction phase={phase} picked={Boolean(picked)} onRequest={submit} onCancel={() => setConfirm(true)} onChat={() => go(`/chat/${post.chatId}`)} onBack={() => go("/nearby")} />
      </footer>
      }
    >
      <main style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-md)", padding: "0 var(--space-inset-md) var(--space-inset-lg)" }}>
        <span style={{ display: "block", height: PHOTO, ["--size-media-w" as string]: "100%", ["--size-media-h" as string]: PHOTO }}>
          <Media alt={post.name} src={post.image} />
        </span>
        <h1 style={{ margin: 0, fontSize: "var(--font-size-heading-lg)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-brand)" }}>{post.name}</h1>
        {phase === "accepted" ? <Banner tone="Success" contained showAction={false} showClose={false} message={acceptedMessage(post.giver, windowLabel)} /> : null}
        {phase === "reserved" ? <Banner tone="Info" contained showAction={false} showClose={false} message="Reserved for someone else. You're next in line." /> : null}
        {gone ? <Banner tone="Info" contained showAction={false} showClose={false} message="This post is no longer available." /> : null}
        <Facts post={post} />
        <Giver post={post} />
        {post.note ? <p style={{ margin: 0, color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>&ldquo;{post.note}&rdquo;</p> : null}
        {phase === "pick" || phase === "sending" ? (
          <div role="radiogroup" aria-label="Pick a time" style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)" }}>
            <h2 style={{ margin: 0, fontSize: "var(--font-size-body-base)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>Pick a time</h2>
            {post.windows.map((window) => (
              <Chip key={window} block label={window} selected={picked === window ? "True" : "False"} showLeadingIcon role="radio" aria-checked={picked === window} state={phase === "sending" ? "Disabled" : "Default"} onClick={() => setPicked(window)} />
            ))}
          </div>
        ) : null}
        {phase === "sent" || phase === "reserved" ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-stack-xs)", padding: "var(--space-inset-md)", borderRadius: "var(--radius-card)", background: "var(--color-background-subtle)" }}>
            <p style={{ margin: 0, fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>Requested for {windowLabel}</p>
            <p style={{ margin: 0, fontSize: "var(--font-size-body-xs)", color: "var(--color-text-secondary)" }}>We&apos;ll tell you if {post.giver} accepts.</p>
          </div>
        ) : null}
      </main>
      {toast ? (
        <div style={{ position: "fixed", left: "var(--space-inset-md)", right: "var(--space-inset-md)", bottom: "calc(var(--spacing-128) + var(--spacing-24))", zIndex: 3 }}>
          <Toast tone={toast === "Report sent" ? "Success" : "Error"} title={toast} showBody={false} showAction={false} dismissAfter={4000} onClose={() => setToast(null)} />
        </div>
      ) : null}
      {confirm ? (
        <div style={{ position: "fixed", inset: 0, zIndex: 5, display: "grid", placeItems: "center", padding: "var(--space-inset-lg)", background: "color-mix(in srgb, var(--color-background-inverse) calc(var(--opacity-scrim) * 100%), transparent)" }}>
          <Dialog title="Cancel your request?" body="Your pickup time will be released for another neighbor." cancelLabel="Keep it" confirmLabel="Cancel request" showClose={false} cancelVariant="Secondary" confirmVariant="Error" actionSize="MD" fillActions onCancel={() => setConfirm(false)} onConfirm={cancel} />
        </div>
      ) : null}
    </ScreenFrame>
  );
}

function PostAction({ phase, picked, onRequest, onCancel, onChat, onBack }: { phase: Phase; picked: boolean; onRequest: () => void; onCancel: () => void; onChat: () => void; onBack: () => void }) {
  if (phase === "sending") return <Button variant="Primary" size="LG" label="Sending" leadingIcon leadingIconSwap={<SpinnerIcon />} style={{ width: "100%" }} />;
  if (phase === "pick") return <Button variant="Primary" size="LG" label="Request" disabled={!picked} onClick={onRequest} style={{ width: "100%" }} />;
  if (phase === "sent" || phase === "reserved") return <Button variant="Secondary" size="LG" label="Cancel request" onClick={onCancel} style={{ width: "100%" }} />;
  if (phase === "accepted") return <Button variant="Primary" size="LG" label="Open chat" onClick={onChat} style={{ width: "100%" }} />;
  return <Button variant="Secondary" size="LG" label="Back to Nearby" onClick={onBack} style={{ width: "100%" }} />;
}

function Facts({ post }: { post: NearbyPost }) {
  const rows = [
    ["Use by", post.useBy],
    ["State", post.condition],
    ["Distance", distanceLabel(post.distanceM)],
  ] as const;
  return (
    <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: "var(--space-stack-sm)", padding: "var(--space-inset-md)", borderRadius: "var(--radius-card)", border: "var(--border-hairline) solid var(--color-border-subtle)", background: "var(--color-background-surface)" }}>
      {rows.map(([label, value]) => (
        <div key={label} style={{ display: "flex", justifyContent: "space-between", gap: "var(--space-inline-md)" }}>
          <dt style={{ color: "var(--color-text-secondary)", fontSize: "var(--font-size-body-sm)" }}>{label}</dt>
          <dd style={{ margin: 0, color: "var(--color-text-primary)", fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)" }}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Giver({ post }: { post: NearbyPost }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-inline-md)", padding: "var(--space-inset-md)", borderRadius: "var(--radius-card)", border: "var(--border-hairline) solid var(--color-border-subtle)", background: "var(--color-background-surface)" }}>
      <Avatar size="LG" initials={post.initial} />
      <div style={{ flex: 1 }}>
        <p style={{ margin: 0, fontSize: "var(--font-size-body-sm)", fontWeight: "var(--font-weight-semibold)", color: "var(--color-text-primary)" }}>{post.giver}</p>
        <p style={{ margin: 0, fontSize: "var(--font-size-body-xs)", color: "var(--color-text-secondary)" }}>{post.handoffs} handoffs · Member since {post.memberSince}</p>
      </div>
      <span style={{ color: "var(--color-icon-brand)" }}>
        <ShieldIcon />
      </span>
    </div>
  );
}

function startPhase(preview: string | undefined, status: "sent" | "accepted" | undefined, seeded: boolean): Phase {
  if (preview === "reserved" || preview === "expired" || preview === "removed") return preview;
  if (preview === "error") return "pick";
  if (status === "accepted" || seeded) return "accepted";
  if (status === "sent") return "sent";
  return "pick";
}

function acceptedMessage(giver: string, window: string): string {
  const pickup = window.charAt(0).toLowerCase() + window.slice(1);
  return `${giver} accepted. Pickup ${pickup}.`;
}
