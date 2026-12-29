import { ItemScreen } from "../../../../components/fridge/item-screen";

export default async function FridgeItemPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ state?: string }>;
}) {
  const { id } = await params;
  const { state } = await searchParams;
  return <ItemScreen key={`${id}-${state ?? "item"}`} id={id} state={state} />;
}
