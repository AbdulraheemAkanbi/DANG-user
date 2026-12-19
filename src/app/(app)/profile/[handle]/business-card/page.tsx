import { notFound, redirect } from "next/navigation";

import { ProfileBusinessCardView } from "@/components/profile/profile-business-card-view";
import { getProfileBySlug } from "@/lib/profile-data";

type PageProps = {
  params: { handle: string };
};

export default function ProfileBusinessCardPage({ params }: PageProps) {
  const profile = getProfileBySlug(params.handle);
  if (!profile?.hasBusinessCard) notFound();

  if (profile.id === "me") {
    redirect("/profile/business-card");
  }

  return <ProfileBusinessCardView profile={profile} isSelf={false} />;
}