import * as React from "react";
import Link from "next/link";
import { Headphones } from "lucide-react";

import { Button } from "@/components/ui/button";

export const HelpContactCta = React.memo(function HelpContactCta({
  categoryId,
}: {
  categoryId?: string
}) {
  const contactHref = categoryId
    ? `/help/contact?category=${encodeURIComponent(categoryId)}`
    : '/help/contact'
  return (
    <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#3D2D6E] px-5 py-5 text-white sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-white/15">
          <div className=" bg-white rounded-lg h-12 w-12 flex items-center justify-center justify-self-center">

          <Headphones className="size-5 text-[#6B5BE6]" />
          </div>
        </span>
        <div>
        <span className="text-sm font-bold leading-relaxed sm:text-base">
          Didn&apos;t find your answer?<br /> 
        </span>
        <span className="text-[#C9C2EA] text-sm">Our support team will help you out.</span>
        </div>
      </div>
      <Button
        variant="outline"
        className="shrink-0 border-white/30 bg-white hover:bg-neutral-surface text-[#6B5BE6]"
        asChild
      >
        <Link href={contactHref}>Contact Us</Link>
      </Button>
    </div>
  );
});