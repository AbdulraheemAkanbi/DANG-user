import { redirect } from "next/navigation";

type PageProps = { params: Promise<{ postId: string }> };

/** Legacy community post URL — canonical thread is `/posts/[id]`. */
export default async function CommunityPostRedirectPage({ params }: PageProps) {
  const { postId } = await params;
  redirect(`/posts/${encodeURIComponent(postId)}`);
}