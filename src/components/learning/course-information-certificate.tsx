"use client";

import * as React from "react";

import { useMyCertificatesQuery } from "@/app/(app)/learning/api-requests";
import { CourseCertificateActions } from "@/components/learning/course-certificate-actions";
import { CourseCertificateArt } from "@/components/learning/course-certificate-art";
import { useLearningUi } from "@/components/learning/learning-context";
import type { CourseDetail } from "@/lib/learning-data";

type CourseInformationCertificateProps = {
  course: CourseDetail;
};

export function CourseInformationCertificate({
  course,
}: CourseInformationCertificateProps) {
  const { openCertificate } = useLearningUi();
  const certificatesQuery = useMyCertificatesQuery();
  const cert = React.useMemo(
    () =>
      certificatesQuery.data?.find((c) => c.courseId === course.id) ?? null,
    [certificatesQuery.data, course.id],
  );

  const isComplete =
    course.enrolled && (course.progress ?? 0) >= 100;

  if (!isComplete) return null;

  return (
    <section className="dang-surface bg-neutral-white p-4 sm:p-5">
      <h2 className="text-sm font-bold text-neutral-black">Your certificate</h2>
      <p className="mt-1 text-xs text-neutral-secondary">
        You&apos;ve completed this course. View, share, or download your
        certificate below.
      </p>
      <div className="mt-4 overflow-hidden rounded-xl border border-neutral-border bg-neutral-surface/50 p-3 sm:p-4">
        <div className="pointer-events-none mx-auto max-h-[min(420px,55vh)] overflow-hidden">
          <CertificatePreviewScale>
            <CourseCertificateArt course={course} certificate={cert} />
          </CertificatePreviewScale>
        </div>
      </div>
      <CourseCertificateActions
        cert={cert}
        courseTitle={course.title}
        onViewCertificate={openCertificate}
        className="mt-4"
      />
    </section>
  );
}

function CertificatePreviewScale({ children }: { children: React.ReactNode }) {
  return (
    <div className="origin-top scale-[0.48] sm:scale-[0.58] md:scale-[0.65]">
      {children}
    </div>
  );
}