"use client";

import { cn } from "@/lib/utils/cn";

type ActionButtonsProps = {
  deleteLabel?: string;
  editLabel?: string;
  onDelete?: () => void;
  onEdit?: () => void;
};

function PencilIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M4 20h4.5L19 9.5 14.5 5 4 15.5V20Z"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path
        d="m13.5 6 4.5 4.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M5 7h14"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <path
        d="M9 7V5h6v2"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path
        d="M7 7l1 13h8l1-13"
        stroke="currentColor"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path
        d="M10 11v5M14 11v5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="2"
      />
    </svg>
  );
}

function IconButton({
  className,
  label,
  onClick,
  tone
}: {
  className?: string;
  label: string;
  onClick: () => void;
  tone: "neutral" | "danger";
}) {
  return (
    <button
      aria-label={label}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-md border text-sm transition",
        tone === "danger"
          ? "border-red-500/35 bg-red-500/10 text-red-200 hover:border-red-400 hover:bg-red-500/20"
          : "border-white/10 bg-white/[0.04] text-surface-muted hover:border-brand-orange/50 hover:text-white",
        className
      )}
      onClick={onClick}
      type="button"
    >
      {tone === "danger" ? <TrashIcon /> : <PencilIcon />}
    </button>
  );
}

export function ActionButtons({
  deleteLabel = "Delete",
  editLabel = "Edit",
  onDelete,
  onEdit
}: ActionButtonsProps) {
  return (
    <div className="flex shrink-0 items-center gap-2">
      {onEdit ? <IconButton label={editLabel} onClick={onEdit} tone="neutral" /> : null}
      {onDelete ? (
        <IconButton label={deleteLabel} onClick={onDelete} tone="danger" />
      ) : null}
    </div>
  );
}
