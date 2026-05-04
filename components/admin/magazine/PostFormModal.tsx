"use client";

import { useState, type FormEvent } from "react";

import { Modal } from "@/components/admin/Modal";
import { SelectField } from "@/components/admin/SelectField";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { MagazinePost, MagazinePostType } from "@/lib/marketing/types";

export type MagazinePostFormValues = {
  caption: string;
  competition: string;
  date: string;
  imageUrl: string;
  position: string;
  type: MagazinePostType;
};

type PostFormModalProps = {
  initialValues: MagazinePostFormValues;
  isOpen: boolean;
  mode: "add" | "edit";
  onClose: () => void;
  onSubmit: (values: MagazinePostFormValues) => void;
};

export function createEmptyMagazinePostValues(): MagazinePostFormValues {
  return {
    caption: "",
    competition: "",
    date: "",
    imageUrl: "",
    position: "",
    type: "POST"
  };
}

export function toMagazinePostFormValues(post: MagazinePost): MagazinePostFormValues {
  return {
    caption: post.caption,
    competition: post.competition ?? "",
    date: post.date,
    imageUrl: post.imageUrl,
    position: post.position ?? "",
    type: post.type
  };
}

export function PostFormModal({
  initialValues,
  isOpen,
  mode,
  onClose,
  onSubmit
}: PostFormModalProps) {
  const [values, setValues] = useState<MagazinePostFormValues>(initialValues);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({
      ...values,
      competition: values.type === "RESULT" ? values.competition : "",
      position: values.type === "RESULT" ? values.position : ""
    });
  }

  return (
    <Modal
      description="Manage the content that appears on the public Split Magazine page."
      isOpen={isOpen}
      onClose={onClose}
      title={mode === "add" ? "Add Post" : "Edit Post"}
    >
      <form className="grid gap-4" onSubmit={handleSubmit}>
        <div className="rounded-md border border-dashed border-white/15 bg-white/[0.02] p-4 text-sm text-white/60">
          Image upload will connect here later. For now use a public image URL.
        </div>

        <Input
          id="magazine-image-url"
          label="Image URL"
          onChange={(event) =>
            setValues((currentValues) => ({
              ...currentValues,
              imageUrl: event.target.value
            }))
          }
          placeholder="https://..."
          required
          type="url"
          value={values.imageUrl}
        />

        <label className="block" htmlFor="magazine-caption">
          <span className="mb-2 block text-sm font-semibold text-white">Caption</span>
          <textarea
            className="input min-h-28 resize-none"
            id="magazine-caption"
            onChange={(event) =>
              setValues((currentValues) => ({
                ...currentValues,
                caption: event.target.value
              }))
            }
            placeholder="Post caption"
            required
            value={values.caption}
          />
        </label>

        <div className="grid gap-4 md:grid-cols-2">
          <SelectField
            id="magazine-type"
            label="Type"
            onChange={(event) =>
              setValues((currentValues) => ({
                ...currentValues,
                competition: event.target.value === "RESULT" ? currentValues.competition : "",
                position: event.target.value === "RESULT" ? currentValues.position : "",
                type: event.target.value as MagazinePostType
              }))
            }
            options={[
              { label: "Post", value: "POST" },
              { label: "Result", value: "RESULT" }
            ]}
            value={values.type}
          />
          <Input
            id="magazine-date"
            label="Date"
            onChange={(event) =>
              setValues((currentValues) => ({
                ...currentValues,
                date: event.target.value
              }))
            }
            required
            type="date"
            value={values.date}
          />
        </div>

        {values.type === "RESULT" ? (
          <div className="grid gap-4 md:grid-cols-2">
            <Input
              id="magazine-position"
              label="Position"
              onChange={(event) =>
                setValues((currentValues) => ({
                  ...currentValues,
                  position: event.target.value
                }))
              }
              placeholder="1st Place"
              required
              value={values.position}
            />
            <Input
              id="magazine-competition"
              label="Competition Name"
              onChange={(event) =>
                setValues((currentValues) => ({
                  ...currentValues,
                  competition: event.target.value
                }))
              }
              placeholder="National Championship"
              required
              value={values.competition}
            />
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button onClick={onClose} type="button" variant="secondary">
            Cancel
          </Button>
          <Button type="submit">{mode === "add" ? "Add Post" : "Save Changes"}</Button>
        </div>
      </form>
    </Modal>
  );
}
