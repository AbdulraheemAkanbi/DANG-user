import { notFound } from "next/navigation";

import { HelpRequestDetailView } from "@/components/help/help-request-detail-view";
import { getSupportRequest } from "@/lib/help-data";

type PageProps = { params: Promise<{ id: string }> };

export default async function HelpRequestDetailPage({ params }: PageProps) {
  const { id } = await params;
  const request = getSupportRequest(id);
  if (!request) notFound();
  return <HelpRequestDetailView request={request} />;
}