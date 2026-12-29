import { SnapRoute } from "../../../components/fridge/snap-review";

export default async function CaptureReviewPage({ searchParams }: { searchParams: Promise<{ phase?: string }> }) {
  const { phase } = await searchParams;
  return <SnapRoute phase={phase} />;
}
