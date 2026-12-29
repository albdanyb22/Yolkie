"use client";

import { use } from "react";
import { MyPostScreen } from "../../../components/fridge/my-post-screen";

export default function MyPostPage({ params }: { params: Promise<{ postId: string }> }) {
  const { postId } = use(params);
  return <MyPostScreen postId={postId} />;
}
