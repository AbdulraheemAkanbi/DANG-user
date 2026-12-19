"use client";

import * as React from "react";
import { Award, Check, CloudDownload, Share2 } from "lucide-react";

import {
  useBuyCourseMutation,
  useEnrollCourseMutation,
  useMyCertificatesQuery,
  useCertificateDetailQuery,
} from "@/app/(app)/learning/api-requests";
import { useLearningUi } from "@/components/learning/learning-context";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import type { CourseDetail } from "@/lib/learning-data";
import { formatNgn } from "@/lib/auth/membership-plans";
import { cn } from "@/lib/utils";

type LearningModalsProps = {
  course: CourseDetail;
  enrollmentId?: string | null;
};

export function LearningModals({ course }: LearningModalsProps) {
  const {
    enrollOpen,
    paymentOpen,
    completeOpen,
    certificateOpen,
    setEnrollOpen,
    setPaymentOpen,
    setCompleteOpen,
    setCertificateOpen,
    openPayment,
  } = useLearningUi();

  const [usePoints, setUsePoints] = React.useState(
    course.pointsPrice > 0,
  );
  const [provider, setProvider] = React.useState<"PAYSTACK" | "FLUTTERWAVE">(
    "PAYSTACK",
  );

  const enrollMutation = useEnrollCourseMutation(course.id);
  const buyMutation = useBuyCourseMutation(course.id);
  const certificatesQuery = useMyCertificatesQuery();

  const courseCert = React.useMemo(
    () =>
      certificatesQuery.data?.find((c) => c.courseId === course.id) ?? null,
    [certificatesQuery.data, course.id],
  );

  const certDetailQuery = useCertificateDetailQuery(
    certificateOpen && courseCert ? courseCert.id : null,
  );

  const cert = certDetailQuery.data ?? courseCert;
  const isFree = course.pricing === "free" || course.price <= 0;

  const handleEnrollConfirm = () => {
    if (isFree) {
      enrollMutation.mutate(undefined, {
        onSuccess: () => setEnrollOpen(false),
      });
      return;
    }
    openPayment();
    setEnrollOpen(false);
  };

  const handlePay = async () => {
    if (usePoints && course.pointsPrice > 0) {
      buyMutation.mutate(
        { payWith: "POINTS" },
        {
          onSuccess: () => setPaymentOpen(false),
        },
      );
      return;
    }
    buyMutation.mutate(
      { payWith: "MONEY", provider, method: "CARD" },
      {
        onSuccess: (result) => {
          if (result.checkoutUrl) {
            window.location.href = result.checkoutUrl;
            return;
          }
          setPaymentOpen(false);
        },
      },
    );
  };

  return (
    <>
      <Modal
        open={enrollOpen}
        onOpenChange={setEnrollOpen}
        size="sm"
        showClose
      >
        <p className="text-xs text-neutral-placeholder">Enroll in this course</p>
        <h2 className="mt-1 text-lg font-bold text-neutral-black">
          {course.title}
        </h2>
        <div className="mt-4 rounded-xl border border-neutral-border p-4">
          <p className="text-sm font-bold text-neutral-black">
            What you&apos;ll learn
          </p>
          <ul className="mt-3 space-y-2">
            {(course.learnItems.length > 0
              ? course.learnItems
              : ["Course curriculum on the learning hub"]
            ).map((item) => (
              <li key={item} className="flex gap-2 text-sm text-neutral-dark">
                <Check className="mt-0.5 size-4 shrink-0 text-primary-500" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => setEnrollOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="brand"
            className="rounded-full"
            disabled={enrollMutation.isPending}
            onClick={handleEnrollConfirm}
          >
            {isFree ? "Enroll now" : "Continue"}
          </Button>
        </div>
      </Modal>

      <Modal
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        size="md"
        showClose
      >
        <div className="flex gap-3 border-b border-neutral-border pb-4">
          <div className="size-16 shrink-0 rounded-lg bg-gradient-to-br from-[#C4B5A0] to-[#E8DDD0]" />
          <div>
            <p className="font-bold text-neutral-black">{course.title}</p>
            <p className="text-xs text-neutral-placeholder">{course.instructor}</p>
            <p className="text-xs text-neutral-secondary">
              {course.lessonCount} Lessons · {course.studyTime}
            </p>
          </div>
        </div>
        <div className="mt-4 space-y-2 text-sm">
          <Row
            label="Course Price"
            value={formatNgn(course.price)}
          />
          {course.pointsPrice > 0 ? (
            <Row
              label="Pay with points"
              value={usePoints ? `${course.pointsPrice} pts` : "—"}
              action={
                <button
                  type="button"
                  onClick={() => setUsePoints(!usePoints)}
                  className={cn(
                    "relative h-6 w-11 rounded-full transition-colors",
                    usePoints ? "bg-primary-500" : "bg-neutral-border"
                  )}
                  aria-pressed={usePoints}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 size-5 rounded-full bg-white transition-transform",
                      usePoints ? "left-5" : "left-0.5"
                    )}
                  />
                </button>
              }
            />
          ) : null}
          <Row
            label="Amount to pay"
            value={
              usePoints && course.pointsPrice > 0
                ? `${course.pointsPrice} points`
                : formatNgn(course.price)
            }
            bold
          />
        </div>
        {!usePoints || course.pointsPrice <= 0 ? (
          <>
            <p className="mt-4 text-sm font-bold">Select payment option</p>
            <div className="mt-2 space-y-2">
              <PaymentOption
                name="Paystack"
                selected={provider === "PAYSTACK"}
                onSelect={() => setProvider("PAYSTACK")}
              />
              <PaymentOption
                name="Flutterwave"
                selected={provider === "FLUTTERWAVE"}
                onSelect={() => setProvider("FLUTTERWAVE")}
              />
            </div>
          </>
        ) : null}
        <div className="mt-6 flex justify-end gap-2">
          <Button
            variant="outline"
            className="rounded-full"
            onClick={() => setPaymentOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="brand"
            className="rounded-full"
            disabled={buyMutation.isPending}
            onClick={handlePay}
          >
            {usePoints && course.pointsPrice > 0 ? "Pay with points" : "Proceed to pay"}
          </Button>
        </div>
      </Modal>

      <Modal
        open={completeOpen}
        onOpenChange={setCompleteOpen}
        size="sm"
        showClose={false}
        className="text-center"
      >
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary-50">
          <Award className="size-8 text-primary-500" />
        </div>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-wide text-primary-500">
          Course complete
        </p>
        <h2 className="mt-1 text-xl font-bold">You did it! 🎉</h2>
        <p className="mt-2 text-sm text-neutral-secondary">
          You&apos;ve completed <strong>{course.title}</strong>. Your progress has
          been saved.
        </p>
        <div className="mt-4 flex divide-x divide-neutral-border rounded-xl border border-neutral-border">
          <div className="flex-1 py-3">
            <p className="text-lg font-bold">{course.lessonCount}</p>
            <p className="text-xs text-neutral-placeholder">Lessons</p>
          </div>
          <div className="flex-1 py-3">
            <p className="text-lg font-bold">{course.studyTime}</p>
            <p className="text-xs text-neutral-placeholder">Study time</p>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <Button variant="outline" className="flex-1 rounded-full" onClick={() => setCompleteOpen(false)}>
            Back to course
          </Button>
          <Button variant="brand" className="flex-1 rounded-full" onClick={() => { setCompleteOpen(false); setCertificateOpen(true); }}>
            View Certificate
          </Button>
        </div>
      </Modal>

      <Modal open={certificateOpen} onOpenChange={setCertificateOpen} size="lg" title="Course Certificate">
        <div className="aspect-[4/3] w-full rounded-xl border-4 border-primary-200 bg-gradient-to-br from-primary-50 to-white p-4 text-center">
          <p className="text-lg font-bold">DANG!</p>
          <p className="mt-2 text-xs uppercase tracking-widest">Certificate of completion</p>
          <p className="mt-4 text-2xl font-bold">
            {cert?.recipientName ?? "Certificate holder"}
          </p>
          <p className="mt-2 text-sm text-neutral-secondary">{course.title}</p>
        </div>
        <p className="mt-4 text-sm text-neutral-secondary">
          Congratulations on successfully completing the course and earning your
          certificate!
        </p>
        <div className="mt-4 flex gap-2">
          <Button
            variant="outline"
            className="flex-1 gap-2 rounded-full"
            disabled={!cert?.verifyCode}
            onClick={async () => {
              if (!cert?.verifyCode) return;
              const url = `${window.location.origin}/learning?verify=${encodeURIComponent(cert.verifyCode)}`;
              await navigator.clipboard.writeText(url);
            }}
          >
            <Share2 className="size-4" />
            Copy verify link
          </Button>
          {cert?.downloadUrl ? (
            <Button variant="brand" className="flex-1 gap-2 rounded-full" asChild>
              <a href={cert.downloadUrl} target="_blank" rel="noopener noreferrer">
                <CloudDownload className="size-4" />
                Download
              </a>
            </Button>
          ) : (
            <Button variant="brand" className="flex-1 gap-2 rounded-full" disabled>
              <CloudDownload className="size-4" />
              Download
            </Button>
          )}
        </div>
      </Modal>
    </>
  );
}

function Row({
  label,
  value,
  bold,
  action,
}: {
  label: string;
  value: string;
  bold?: boolean;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-neutral-border/60 py-2 last:border-0">
      <span className="text-neutral-secondary">{label}</span>
      <div className="flex items-center gap-2">
        <span className={bold ? "font-bold text-neutral-black" : ""}>{value}</span>
        {action}
      </div>
    </div>
  );
}

function PaymentOption({
  name,
  selected,
  onSelect,
}: {
  name: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-neutral-border px-4 py-3">
      <span className="flex items-center gap-2 text-sm font-medium">
        <span
          className={cn(
            "size-4 rounded-full border-2",
            selected ? "border-primary-500 bg-primary-500" : "border-neutral-border"
          )}
        />
        <button type="button" onClick={onSelect}>
          {name}
        </button>
      </span>
      <span className="text-[10px] text-neutral-placeholder">Visa · Mastercard</span>
    </label>
  );
}