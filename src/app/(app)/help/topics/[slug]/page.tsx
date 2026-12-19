import { notFound } from "next/navigation";

import { HelpTopicView } from "@/components/help/help-topic-view";
import { getHelpTopic } from "@/lib/help-data";

type PageProps = { params: Promise<{ slug: string }> };

export default async function HelpTopicPage({ params }: PageProps) {
  const { slug } = await params;
  const topic = getHelpTopic(slug);
  if (!topic) notFound();
  return <HelpTopicView slug={slug} />;
}