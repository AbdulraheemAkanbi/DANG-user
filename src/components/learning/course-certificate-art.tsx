"use client";

import Image from "next/image";

import type { CourseDetail } from "@/lib/learning-data";
import type { CourseCertificate } from "@/lib/learning/types";
import { cn } from "@/lib/utils";

type CourseCertificateArtProps = {
  course: CourseDetail;
  certificate: CourseCertificate | null;
  className?: string;
};

export function CourseCertificateArt({
  course,
  certificate,
  className,
}: CourseCertificateArtProps) {
  const recipient =
    certificate?.recipientName?.trim() || "Certificate holder";
  const courseTitle =
    certificate?.courseTitle?.trim() || course.title;
  const description =
    certificate?.courseDescription?.trim()
    || course.about?.trim()
    || "This course covered the essential skills and practices required to complete the program successfully.";
  const instructor =
    certificate?.instructorName?.trim() || course.instructorName;
  const completedLabel = formatCompletedDate(
    certificate?.issuedAt ?? new Date().toISOString(),
  );
  const verifyUrl = certificate?.verifyCode
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/learning?verify=${encodeURIComponent(certificate.verifyCode)}`
    : null;
  const qrSrc = verifyUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(verifyUrl)}`
    : null;

  if (certificate?.imageUrl) {
    return (
      <div className={cn("relative w-full overflow-hidden rounded-lg", className)}>
        <Image
          src={certificate.imageUrl}
          alt="Course certificate"
          width={1200}
          height={848}
          className="h-auto w-full"
          unoptimized
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[640px] overflow-hidden rounded-sm bg-white p-[14px] shadow-inner",
        className,
      )}
      style={{
        backgroundImage:
          "linear-gradient(135deg, #5b21b6 0%, #7c3aed 40%, #5b21b6 100%)",
      }}
    >
      <div className="relative border-2 border-primary-200/90 bg-white px-4 py-6 sm:px-8 sm:py-8">
        <div
          className="pointer-events-none absolute inset-3 border border-primary-300/60"
          aria-hidden
        />
        <CertificateWaves />

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex items-center gap-2">
            <DangMark />
            <div>
              <p className="text-lg font-black tracking-tight text-primary-800">
                DANG
              </p>
              <p className="text-[9px] font-medium uppercase tracking-wide text-primary-600">
                Empowered People. Thriving &amp; Impact.
              </p>
            </div>
          </div>
          {qrSrc ? (
            <div className="shrink-0 text-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={qrSrc}
                alt=""
                width={72}
                height={72}
                className="size-[72px] border border-primary-200"
              />
              <p className="mt-1 text-[8px] font-bold uppercase tracking-wide text-primary-700">
                Verify certificate
              </p>
            </div>
          ) : null}
        </div>

        <div className="relative mt-6 text-center">
          <p className="font-serif text-4xl font-semibold tracking-[0.2em] text-primary-900 sm:text-5xl">
            CERTIFICATE
          </p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.35em] text-primary-700">
            of completion
          </p>
          <div className="mx-auto mt-4 h-px w-24 bg-primary-300" />
        </div>

        <div className="relative mt-8 text-center text-sm text-neutral-dark">
          <p>This is to certify that</p>
          <p
            className="mt-3 text-3xl italic text-neutral-black sm:text-4xl"
            style={{ fontFamily: "Georgia, 'Brush Script MT', cursive" }}
          >
            {recipient}
          </p>
          <div className="mx-auto mt-2 h-px w-56 max-w-full bg-neutral-border" />
          <p className="mt-5">has successfully completed the</p>
          <p className="mt-3 text-base font-bold text-primary-800 sm:text-lg">
            {courseTitle}
          </p>
          <p className="mx-auto mt-4 max-w-lg text-xs leading-relaxed text-neutral-secondary sm:text-sm">
            {description}
          </p>
          <p className="mt-6 text-sm text-neutral-dark">
            Completed on{" "}
            <span className="font-bold text-primary-700">{completedLabel}</span>
          </p>
        </div>

        <div className="relative mt-10 grid grid-cols-3 items-end gap-2 text-center text-xs">
          <div>
            <p
              className="text-lg text-primary-900"
              style={{ fontFamily: "Georgia, cursive" }}
            >
              {instructor}
            </p>
            <div className="mx-auto mt-1 h-px w-24 bg-neutral-border" />
            <p className="mt-1 text-[10px] text-neutral-secondary">
              Course Instructor
            </p>
          </div>
          <div className="flex justify-center pb-2">
            <div className="flex size-14 items-center justify-center rounded-full border-2 border-primary-400 bg-primary-50">
              <DangMark className="scale-75" />
            </div>
          </div>
          <div>
            <p
              className="text-lg text-primary-900"
              style={{ fontFamily: "Georgia, cursive" }}
            >
              DANG Team
            </p>
            <div className="mx-auto mt-1 h-px w-24 bg-neutral-border" />
            <p className="mt-1 text-[10px] text-neutral-secondary">
              Program Director
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function DangMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex size-9 items-center justify-center rounded-lg bg-primary-700 text-white",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
        <path d="M12 2l2.2 6.8H21l-5.5 4 2.1 6.7L12 15.5 6.4 19.5l2.1-6.7L3 8.8h6.8L12 2z" />
      </svg>
    </div>
  );
}

function CertificateWaves() {
  return (
    <>
      <div
        className="pointer-events-none absolute -bottom-8 -left-16 size-56 rounded-full bg-primary-100/40 blur-2xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-12 -right-12 size-48 rounded-full bg-primary-200/30 blur-2xl"
        aria-hidden
      />
    </>
  );
}

function formatCompletedDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const day = d.getDate();
  const suffix =
    day % 10 === 1 && day !== 11
      ? "st"
      : day % 10 === 2 && day !== 12
        ? "nd"
        : day % 10 === 3 && day !== 13
          ? "rd"
          : "th";
  const month = d.toLocaleDateString("en-GB", { month: "short" });
  const year = d.getFullYear();
  return `${day}${suffix} ${month}. ${year}`;
}