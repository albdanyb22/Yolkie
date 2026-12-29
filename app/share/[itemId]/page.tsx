"use client";

import { use } from "react";
import { ShareScreen } from "../../../components/fridge/share-screen";

export default function SharePage({ params }: { params: Promise<{ itemId: string }> }) {
  const { itemId } = use(params);
  return <ShareScreen itemId={itemId} />;
}
