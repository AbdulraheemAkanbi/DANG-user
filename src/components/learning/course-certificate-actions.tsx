"use client";

import { CloudDownload, Share2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { CourseCertificate } from "@/lib/learning/types";

type CourseCertificateActionsProps = {
  cert: CourseCertificate | null;
  courseTitle: string;
  onViewCertificate?: () => void;
  className?: string;
};

export function CourseCertificateActions({
  cert,
  courseTitle,
  onViewCertificate,
  className,
}: CourseCertificateActionsProps) {
  return (
    <div className={className}>
      {onViewCertificate ? (
        <Button
          type="button"
          variant="brand"
          className="mb-3 h-11 w-full rounded-full font-bold sm:w-auto sm:px-8"
          onClick={onViewCertificate}
        >
          View Certificate
        </Button>
      ) : null}
      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          type="button"
          variant="outline"
          className="flex-1 gap-2 rounded-full"
          onClick={async () => {
            const verifyCode = cert?.verifyCode;
            const url = verifyCode
              ? `${window.location.origin}/learning?verify=${encodeURIComponent(verifyCode)}`
              : window.location.href;
            try {
              if (navigator.share) {
                await navigator.share({
                  title: `${courseTitle} — Certificate`,
                  text: "My course certificate from Dang!",
                  url,
                });
                return;
              }
            } catch {
              /* cancelled */
            }
            await navigator.clipboard.writeText(url);
          }}
        >
          <Share2 className="size-4" />
          Share Certificate
        </Button>
        {cert?.downloadUrl ? (
          <Button variant="brand" className="flex-1 gap-2 rounded-full" asChild>
            <a href={cert.downloadUrl} target="_blank" rel="noopener noreferrer">
              <CloudDownload className="size-4" />
              Download Certificate
            </a>
          </Button>
        ) : (
          <Button variant="brand" className="flex-1 gap-2 rounded-full" disabled>
            <CloudDownload className="size-4" />
            Download Certificate
          </Button>
        )}
      </div>
    </div>
  );
}