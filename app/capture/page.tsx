import { CaptureScreen } from "../../components/fridge/capture-screen";

export default async function CapturePage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  return <CaptureScreen state={state} />;
}
