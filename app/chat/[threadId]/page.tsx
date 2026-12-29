import { ChatScreen } from "../../../components/fridge/chat-screen";

export default async function ChatPage({ params, searchParams }: { params: Promise<{ threadId: string }>; searchParams: Promise<{ state?: string }> }) {
  const { threadId } = await params;
  const { state } = await searchParams;
  return <ChatScreen threadId={threadId} state={state} />;
}
