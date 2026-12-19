import { ProfileBusinessCardView } from "@/components/profile/profile-business-card-view";
import { AMY_PROFILE } from "@/lib/profile-data";

export default function MyBusinessCardPage() {
  return <ProfileBusinessCardView profile={AMY_PROFILE} isSelf />;
}