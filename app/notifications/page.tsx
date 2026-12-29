import { NotificationCenter } from "../../components/fridge/notification-center";

export default async function NotificationsPage({ searchParams }: { searchParams: Promise<{ state?: string; demo?: string }> }) {
  const { state, demo } = await searchParams;
  return <NotificationCenter state={state} demo={demo === "1"} />;
}