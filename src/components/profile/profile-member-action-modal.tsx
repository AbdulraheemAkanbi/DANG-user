"use client";

import * as React from "react";

import { Avatar } from "@/components/ui/avatar";
import { Modal } from "@/components/ui/modal";
import type { ProfileRecord } from "@/lib/profile-data";
import { cn } from "@/lib/utils";

export type ProfileMemberAction =
  | "unfollow"
  | "block"
  | "unblock"
  | "report"
  | "report-success";

export type ProfileMemberActionSubject = Pick<
  ProfileRecord,
  "id" | "name" | "initials" | "color" | "handle"
>;

type ProfileMemberActionModalProps = {
  subject: ProfileMemberActionSubject | null;
  action: ProfileMemberAction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (payload?: { reason: string; comment?: string }) => void;
  pending?: boolean;
  reportReasons?: string[];
};

export const ProfileMemberActionModal = React.memo(
  function ProfileMemberActionModal({
    subject,
    action,
    open,
    onOpenChange,
    onConfirm,
    pending = false,
    reportReasons = [],
  }: ProfileMemberActionModalProps) {
    const [reason, setReason] = React.useState("");
    const [comment, setComment] = React.useState("");

    React.useEffect(() => {
      if (!open) {
        setReason("");
        setComment("");
        return;
      }
      if (action === "report" && reportReasons.length > 0) {
        setReason(reportReasons[0]);
      }
    }, [action, open, reportReasons]);

    if (!subject || !action) return null;

    const firstName = subject.name.split(" ")[0] || subject.name;

    if (action === "report-success") {
      return (
        <Modal
          open={open}
          onOpenChange={onOpenChange}
          size="sm"
          className="text-center"
          showClose={false}
        >
          <div className="flex flex-col items-center px-2 pb-2 pt-4">
            <span className="flex size-14 items-center justify-center rounded-full bg-primary-50 text-2xl">
              ✓
            </span>
            <h2 className="mt-4 text-lg font-bold text-neutral-black">
              Report submitted
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-secondary">
              Thanks for letting us know about {firstName}. Our team will
              review your report.
            </p>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="mt-6 h-11 w-full rounded-full bg-primary-500 text-sm font-bold text-white transition-colors hover:bg-primary-600"
            >
              Done
            </button>
          </div>
        </Modal>
      );
    }

    if (action === "report") {
      const canSubmit = reason.trim().length >= 3 && !pending;
      return (
        <Modal
          open={open}
          onOpenChange={onOpenChange}
          size="md"
          title={`Report ${firstName}`}
          description={`Help us understand what's going on. Reports about ${subject.handle} are confidential.`}
        >
          {reportReasons.length === 0 ? (
            <p className="text-sm text-neutral-secondary">Loading reasons…</p>
          ) : (
            <ul className="space-y-2">
              {reportReasons.map((r) => (
                <li key={r}>
                  <button
                    type="button"
                    onClick={() => setReason(r)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm",
                      reason === r
                        ? "border-primary-300 bg-primary-50"
                        : "border-neutral-border"
                    )}
                  >
                    <span
                      className={cn(
                        "size-4 shrink-0 rounded-full border-2",
                        reason === r
                          ? "border-primary-500 bg-primary-500"
                          : "border-neutral-border"
                      )}
                    />
                    {r}
                  </button>
                </li>
              ))}
            </ul>
          )}
          <label className="mt-4 block text-sm font-semibold text-neutral-black">
            Additional details (optional)
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={4}
              maxLength={1000}
              placeholder="Share anything else that might help our moderators."
              className="mt-2 w-full rounded-xl border border-neutral-border px-4 py-3 text-sm font-normal text-neutral-dark placeholder:text-neutral-placeholder"
            />
          </label>
          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="h-11 flex-1 rounded-full border border-neutral-border text-sm font-bold text-neutral-dark hover:bg-neutral-surface"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canSubmit}
              onClick={() => onConfirm({ reason: reason.trim(), comment })}
              className="h-11 flex-1 rounded-full bg-secondary-500 text-sm font-bold text-white transition-colors hover:bg-secondary-600 disabled:opacity-50"
            >
              {pending ? "…" : "Submit report"}
            </button>
          </div>
        </Modal>
      );
    }

    const config = confirmCopy(action, subject.name, firstName);
    const danger = action === "block";

    return (
      <Modal
        open={open}
        onOpenChange={onOpenChange}
        size="sm"
        className="text-center"
        showClose={false}
      >
        <div className="flex flex-col items-center px-2 pb-2 pt-4">
          <Avatar
            initials={subject.initials}
            color={subject.color}
            size="lg"
            className="size-16 text-lg"
          />
          <h2 className="mt-4 text-lg font-bold text-neutral-black">
            {config.title}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-secondary">
            {config.body}
          </p>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              onConfirm();
            }}
            className={cn(
              "mt-6 h-11 w-full rounded-full text-sm font-bold text-white transition-colors disabled:opacity-60",
              danger
                ? "bg-secondary-500 hover:bg-secondary-600"
                : "bg-primary-500 hover:bg-primary-600"
            )}
          >
            {pending ? "…" : config.confirmLabel}
          </button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="mt-3 text-sm font-medium text-neutral-secondary hover:text-neutral-dark"
          >
            Cancel
          </button>
        </div>
      </Modal>
    );
  }
);

function confirmCopy(
  action: "unfollow" | "block" | "unblock",
  fullName: string,
  firstName: string
) {
  switch (action) {
    case "block":
      return {
        title: `Block ${fullName}?`,
        body: `${firstName} won't be able to see your profile, message you, or invite you to circles. She won't be told you blocked her.`,
        confirmLabel: "Block",
      };
    case "unblock":
      return {
        title: `Unblock ${fullName}?`,
        body: `${firstName} will be able to see your profile and message you again if your settings allow it.`,
        confirmLabel: "Unblock",
      };
    default:
      return {
        title: `Unfollow ${fullName}?`,
        body: "Her posts will stop appearing in your Following feed. You can follow her again any time and she is not told either way.",
        confirmLabel: "Unfollow",
      };
  }
}