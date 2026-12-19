import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ProfileConnectionsRoute } from "@/components/profile/profile-connections-route";

type PageProps = {
  params: { handle: string };
};

export default function ProfilePeoplePage({ params }: PageProps) {
  if (
    params.handle === "people"
    || params.handle === "business-card"
    || params.handle === "spaces-in-common"
  ) {
    notFound();
  }

  return (
    <Suspense fallback={null}>
      <ProfileConnectionsRoute handleSlug={params.handle} />
    </Suspense>
  );
}