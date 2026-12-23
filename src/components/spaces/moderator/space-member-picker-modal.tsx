"use client";

import * as React from "react";
import { Search } from "lucide-react";

import {
  useMemberSearchInfiniteQuery,
  useSpaceMembersPickerInfiniteQuery,
} from "@/app/spaces/api-requests";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/utils";

function useDebounced(value: string, ms = 300) {
  const [debounced, setDebounced] = React.useState(value);
  React.useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(id);
  }, [value, ms]);
  return debounced;
}

export type MemberPickerRow = {
  id: string;
  name: string;
  handle: string;
  initials: string;
  color: string;
  avatarUrl?: string;
};

export type MemberPickerDataSource =
  | { kind: "user-search" }
  | {
      kind: "space-members";
      spaceId: string;
      role?: "MEMBER" | "MODERATOR";
    };

type SpaceMemberPickerModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  mode: "multi" | "invite-row";
  confirmLabel: string;
  dataSource: MemberPickerDataSource;
  pending?: boolean;
  initialSelectedIds?: string[];
  excludeIds?: string[];
  onConfirm: (userIds: string[]) => void;
  onInviteOne?: (userId: string) => void;
};

export function SpaceMemberPickerModal({
  open,
  onOpenChange,
  title,
  description,
  mode,
  confirmLabel,
  dataSource,
  pending = false,
  initialSelectedIds,
  excludeIds = [],
  onConfirm,
  onInviteOne,
}: SpaceMemberPickerModalProps) {
  const [query, setQuery] = React.useState("");
  const debouncedQ = useDebounced(query);
  const [selected, setSelected] = React.useState<Set<string>>(new Set());

  const prevOpenRef = React.useRef(false);
  React.useEffect(() => {
    if (open && !prevOpenRef.current) {
      setSelected(new Set(initialSelectedIds ?? []));
      setQuery("");
    }
    prevOpenRef.current = open;
  }, [open, initialSelectedIds]);

  const isSpaceRoster = dataSource.kind === "space-members";
  const spaceId =
    dataSource.kind === "space-members" ? dataSource.spaceId : null
  const spaceRole =
    dataSource.kind === "space-members" ? dataSource.role : undefined

  const userSearchQuery = useMemberSearchInfiniteQuery(
    debouncedQ,
    open && !isSpaceRoster,
  );

  const spaceMembersQuery = useSpaceMembersPickerInfiniteQuery(spaceId, {
    enabled: open && isSpaceRoster,
    q: debouncedQ,
    role: spaceRole,
  })

  const {
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    isFetching,
  } = isSpaceRoster ? spaceMembersQuery : userSearchQuery

  const members = React.useMemo(() => {
    const exclude = new Set(excludeIds);
    let rows: MemberPickerRow[] = [];
    if (isSpaceRoster) {
      rows =
        spaceMembersQuery.data?.pages.flatMap((p) =>
          p.members.map((m) => ({
            id: m.id,
            name: m.name,
            handle: m.handle,
            initials: m.initials,
            color: m.color,
            avatarUrl: m.avatarUrl,
          })),
        ) ?? [];
    } else {
      rows =
        userSearchQuery.data?.pages.flatMap((p) =>
          p.items.map((m) => ({
            id: m.id,
            name: m.name,
            handle: m.handle,
            initials: m.initials,
            color: m.color,
            avatarUrl: m.avatarUrl,
          })),
        ) ?? [];
    }
    return rows.filter((m) => !exclude.has(m.id));
  }, [
    excludeIds,
    isSpaceRoster,
    spaceMembersQuery.data?.pages,
    userSearchQuery.data?.pages,
  ]);

  const listRef = React.useRef<HTMLUListElement>(null)
  const loadMoreRef = React.useRef<HTMLLIElement>(null)

  React.useEffect(() => {
    const root = listRef.current
    const target = loadMoreRef.current
    if (!open || !root || !target) return
    if (!hasNextPage || isFetchingNextPage) return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          void fetchNextPage()
        }
      },
      { root, rootMargin: "120px", threshold: 0 },
    )
    observer.observe(target)
    return () => observer.disconnect()
  }, [open, members.length, hasNextPage, isFetchingNextPage, fetchNextPage])

  const isInitialLoading =
  (
    isLoading
    || (isFetching && !isFetchingNextPage && members.length === 0)
  );

  const needsQueryBeforeSearch = !isSpaceRoster
  const showTypeToSearch =
    needsQueryBeforeSearch && debouncedQ.length === 0 && !isInitialLoading
  const showEmptyResults =
    debouncedQ.length > 0
    && !isInitialLoading
    && members.length === 0
    && !isFetching

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <Modal
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={description}
      size="md"
      className="max-w-lg"
    >
      <div className="flex items-center gap-2 rounded-full border border-neutral-border bg-neutral-surface px-3 py-2">
        <Search className="size-4 text-neutral-placeholder" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search members"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-neutral-placeholder"
          autoFocus
        />
      </div>

      <ul
        ref={listRef}
        className="mt-4 max-h-[min(50vh,360px)] overflow-y-auto [scrollbar-width:thin]"
      >
        {isInitialLoading ? (
          <>
            <MemberRowSkeleton />
            <MemberRowSkeleton />
            <MemberRowSkeleton />
          </>
        ) : null}

        {showTypeToSearch ? (
          <li className="py-6 text-center text-sm text-neutral-secondary">
            Type a name or handle to search members.
          </li>
        ) : null}

        {showEmptyResults ? (
          <li className="py-6 text-center text-sm text-neutral-secondary">
            No members matched your search.
          </li>
        ) : null}

        {members.map((member) => (
          <MemberRow
            key={member.id}
            member={member}
            mode={mode}
            checked={selected.has(member.id)}
            onToggle={() => toggle(member.id)}
            onInvite={() => onInviteOne?.(member.id)}
            invitePending={pending}
          />
        ))}

        {hasNextPage ? (
          <li ref={loadMoreRef} className="py-2">
            {isFetchingNextPage ? (
              <MemberRowSkeleton />
            ) : (
              <p className="py-2 text-center text-xs text-neutral-placeholder">
                Scroll for more…
              </p>
            )}
          </li>
        ) : null}
      </ul>

      {mode === "multi" ? (
        <div className="mt-4 flex justify-end gap-2 border-t border-neutral-border pt-4">
          <Button
            type="button"
            variant="outline"
            className="rounded-full"
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="brand"
            className="rounded-full"
            disabled={pending || selected.size === 0}
            onClick={() => onConfirm(Array.from(selected))}
          >
            {pending ? "Please wait…" : confirmLabel}
          </Button>
        </div>
      ) : null}
    </Modal>
  );
}

function MemberRowSkeleton() {
  return (
    <li className="flex animate-pulse items-center gap-3 border-b border-neutral-border py-3">
      <div className="size-10 shrink-0 rounded-full bg-neutral-border" />
      <div className="min-w-0 flex-1 space-y-2">
        <div className="h-3 w-32 rounded bg-neutral-border" />
        <div className="h-2.5 w-24 rounded bg-neutral-border" />
      </div>
    </li>
  );
}

function MemberRow({
  member,
  mode,
  checked,
  onToggle,
  onInvite,
  invitePending,
}: {
  member: MemberPickerRow;
  mode: "multi" | "invite-row";
  checked: boolean;
  onToggle: () => void;
  onInvite?: () => void;
  invitePending?: boolean;
}) {
  return (
    <li className="flex items-center gap-3 border-b border-neutral-border py-3 last:border-0">
      <Avatar
        initials={member.initials}
        color={member.color}
        src={member.avatarUrl}
        size="md"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold text-neutral-black">
          {member.name}
        </p>
        <p className="truncate text-xs text-neutral-placeholder">
          {member.handle}
        </p>
      </div>
      {mode === "multi" ? (
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          onClick={onToggle}
          className={cn(
            "flex size-5 items-center justify-center rounded border",
            checked
              ? "border-primary-500 bg-primary-500 text-white"
              : "border-neutral-border bg-white",
          )}
        >
          {checked ? "✓" : null}
        </button>
      ) : (
        <Button
          type="button"
          size="sm"
          variant="brand"
          className="h-8 rounded-full px-4 text-xs"
          disabled={invitePending}
          onClick={onInvite}
        >
          Invite
        </Button>
      )}
    </li>
  );
}