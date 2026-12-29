import { PointsScreen } from "../../../components/fridge/points-screen";

export default async function PointsPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  return <PointsScreen state={state} />;
}
