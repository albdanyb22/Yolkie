import { VerificationScreen } from "../../../components/fridge/verification-screen";

export default async function VerificationPage({ searchParams }: { searchParams: Promise<{ state?: string }> }) {
  const { state } = await searchParams;
  return <VerificationScreen state={state} />;
}
