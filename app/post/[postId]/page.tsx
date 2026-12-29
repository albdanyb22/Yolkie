import { PostScreen } from "../../../components/fridge/post-screen";

export default async function PostPage({
  params,
  searchParams,
}: {
  params: Promise<{ postId: string }>;
  searchParams: Promise<{ state?: string }>;
}) {
  const { postId } = await params;
  const { state } = await searchParams;
  return <PostScreen postId={postId} preview={state} />;
}
