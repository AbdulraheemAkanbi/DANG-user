import { notFound } from "next/navigation";

import { ProfileByHandleRoute } from "@/components/profile/profile-by-handle-route";

type PageProps = {
  params: { handle: string };
};

const RESERVED = new Set(["people", "business-card", "spaces-in-common"]);

export default function ProfileByHandlePage({ params }: PageProps) {
  if (RESERVED.has(params.handle)) notFound();

  return <ProfileByHandleRoute handleSlug={params.handle} />;
}