import { SnapRemote } from "../../../components/fridge/snap-remote";

export default async function CaptureRemotePage({ searchParams }: { searchParams: Promise<{ session?: string }> }) {
  const { session } = await searchParams;
  return <SnapRemote session={session ?? ""} />;
}
