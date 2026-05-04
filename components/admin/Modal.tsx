"use client";

import type { ReactNode } from "react";

import { Button } from "@/components/ui/Button";

type ModalProps = {
  children: ReactNode;
  description?: string;
  isOpen: boolean;
  onClose: () => void;
  title: string;
};

export function Modal({ children, description, isOpen, onClose, title }: ModalProps) {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 py-8 backdrop-blur-sm">
      <div className="max-h-full w-full max-w-3xl overflow-y-auto rounded-md border border-white/10 bg-surface-charcoal shadow-card">
        <div className="flex items-start justify-between gap-4 border-b border-white/10 p-5">
          <div>
            <h2 className="text-2xl">{title}</h2>
            {description ? <p className="mt-2 text-sm">{description}</p> : null}
          </div>
          <Button aria-label="Close modal" onClick={onClose} variant="secondary">
            Close
          </Button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}
