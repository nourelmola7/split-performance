"use client";

import type { FormEvent } from "react";

import { Modal } from "@/components/admin/Modal";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type EditModalField = {
  id: string;
  label: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: "text" | "url";
  value: string;
};

type EditModalProps = {
  description?: string;
  fields: EditModalField[];
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  submitLabel?: string;
  title: string;
};

export function EditModal({
  description,
  fields,
  isOpen,
  onClose,
  onSubmit,
  submitLabel = "Save Changes",
  title
}: EditModalProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <Modal description={description} isOpen={isOpen} onClose={onClose} title={title}>
      <form className="grid gap-4" onSubmit={handleSubmit}>
        {fields.map((field) => (
          <Input
            id={field.id}
            key={field.id}
            label={field.label}
            onChange={(event) => field.onChange(event.target.value)}
            placeholder={field.placeholder}
            required={field.required}
            type={field.type ?? "text"}
            value={field.value}
          />
        ))}
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button onClick={onClose} type="button" variant="secondary">
            Cancel
          </Button>
          <Button type="submit">{submitLabel}</Button>
        </div>
      </form>
    </Modal>
  );
}
