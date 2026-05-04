"use client";

import { useState, type FormEvent } from "react";

import { SelectField } from "@/components/admin/SelectField";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { CoachTimelineEntry } from "@/lib/coach/types";

type CoachNoteFormProps = {
  onAddNote: (note: Pick<CoachTimelineEntry, "type" | "title" | "detail">) => void;
};

export function CoachNoteForm({ onAddNote }: CoachNoteFormProps) {
  const [noteType, setNoteType] = useState<"COACH_NOTE" | "PLAYER_NOTE">("COACH_NOTE");
  const [title, setTitle] = useState("");
  const [detail, setDetail] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim() || !detail.trim()) {
      return;
    }

    onAddNote({
      detail: detail.trim(),
      title: title.trim(),
      type: noteType
    });

    setTitle("");
    setDetail("");
    setNoteType("COACH_NOTE");
  }

  return (
    <form className="grid gap-4 rounded-md border border-white/10 bg-white/[0.03] p-4" onSubmit={handleSubmit}>
      <div className="grid gap-4 md:grid-cols-[12rem_1fr]">
        <SelectField
          id="coach-note-type"
          label="Note Type"
          onChange={(event) => setNoteType(event.target.value as "COACH_NOTE" | "PLAYER_NOTE")}
          options={[
            { label: "Coach note", value: "COACH_NOTE" },
            { label: "Follow-up note", value: "PLAYER_NOTE" }
          ]}
          value={noteType}
        />
        <Input
          id="coach-note-title"
          label="Title"
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Reduce intensity next session"
          value={title}
        />
      </div>
      <Input
        id="coach-note-detail"
        label="Feedback"
        onChange={(event) => setDetail(event.target.value)}
        placeholder="Add the specific coaching note or follow-up instruction"
        value={detail}
      />
      <div className="flex justify-end">
        <Button type="submit">Add Note</Button>
      </div>
    </form>
  );
}
