"use client";

import { Modal } from "@/components/admin/Modal";
import { Button } from "@/components/ui/Button";

type ConfirmDialogProps = {
  confirmLabel?: string;
  description: string;
  isOpen: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  title: string;
};

export function ConfirmDialog({
  confirmLabel = "Delete",
  description,
  isOpen,
  onCancel,
  onConfirm,
  title
}: ConfirmDialogProps) {
  return (
    <Modal description={description} isOpen={isOpen} onClose={onCancel} title={title}>
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <Button onClick={onCancel} type="button" variant="secondary">
          Cancel
        </Button>
        <Button
          className="border-red-500/40 bg-red-500/15 text-red-100 hover:border-red-400 hover:bg-red-500/25"
          onClick={onConfirm}
          type="button"
          variant="secondary"
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
