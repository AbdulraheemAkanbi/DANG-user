import { Suspense } from "react";

import { ProfileSpacesInCommonRoute } from "@/components/profile/profile-spaces-in-common-route";

type PageProps = {
  params: { handle: string };
};

export default function ProfileSpacesInCommonPage({ params }: PageProps) {
  return (
    <Suspense fallback={null}>
      <ProfileSpacesInCommonRoute handleSlug={params.handle} />
    </Suspense>
  );
}