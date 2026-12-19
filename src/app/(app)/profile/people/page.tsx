import { Suspense } from "react";

import { ProfileConnectionsRoute } from "@/components/profile/profile-connections-route";

export default function LoggedInProfilePeoplePage() {
  return (
    <Suspense fallback={null}>
      <ProfileConnectionsRoute />
    </Suspense>
  );
}