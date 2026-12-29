import { FridgeScreen } from "../../components/fridge/fridge-screen";

export default async function FridgePage({ searchParams }: { searchParams: Promise<{ state?: string; tab?: string }> }) {
  const { state, tab } = await searchParams;
  return <FridgeScreen state={state} tab={tab} />;
}
