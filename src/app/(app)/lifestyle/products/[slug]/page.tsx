import { Suspense } from "react";

import { LifestyleProductRoute } from "@/components/lifestyle/lifestyle-product-route";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export default async function LifestyleProductPage({ params }: PageProps) {
  const { slug } = await params;

  return (
    <Suspense fallback={null}>
      <LifestyleProductRoute slug={slug} />
    </Suspense>
  );
}