import { ChatsScreen } from "../../components/fridge/chats-screen";

export default async function ChatsPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  return <ChatsScreen state={state} />;
}
