import { notFound } from "next/navigation";

import { HelpRequestChatView } from "@/components/help/help-request-chat-view";
import { getSupportRequest } from "@/lib/help-data";

type PageProps = { params: Promise<{ id: string }> };

export default async function HelpRequestChatPage({ params }: PageProps) {
  const { id } = await params;
  const request = getSupportRequest(id);
  if (!request) notFound();
  return <HelpRequestChatView request={request} />;
}