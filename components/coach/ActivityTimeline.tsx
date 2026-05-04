"use client";

import { CoachNoteForm } from "@/components/coach/CoachNoteForm";
import { Card } from "@/components/ui/Card";
import type { CoachTimelineEntry } from "@/lib/coach/types";

type ActivityTimelineProps = {
  entries: CoachTimelineEntry[];
  onAddNote: (note: Pick<CoachTimelineEntry, "type" | "title" | "detail">) => void;
};

const timelineTypeLabels: Record<CoachTimelineEntry["type"], string> = {
  COACH_NOTE: "Coach note",
  PLAYER_NOTE: "Player note",
  READINESS: "Readiness",
  WORKOUT: "Workout"
};

export function ActivityTimeline({ entries, onAddNote }: ActivityTimelineProps) {
  return (
    <div className="space-y-5">
      <Card className="p-5">
        <h2 className="text-2xl">Communication Timeline</h2>
        <p className="mt-2 text-sm">
          Readiness submissions, workout completion, coach feedback, and player notes in one thread.
        </p>
        <div className="mt-5">
          <CoachNoteForm onAddNote={onAddNote} />
        </div>
      </Card>

      <Card className="p-5">
        <div className="space-y-4">
          {entries.length > 0 ? (
            entries.map((entry) => (
              <div className="relative border-l border-brand-orange/40 pl-5" key={entry.id}>
                <div className="absolute -left-[5px] top-1 h-2.5 w-2.5 rounded-full bg-brand-orange" />
                <div className="rounded-md border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="text-xs font-black uppercase text-brand-orange">
                      {timelineTypeLabels[entry.type]}
                    </div>
                    <div className="text-xs font-bold text-surface-muted">{entry.createdAt}</div>
                  </div>
                  <h3 className="mt-2 text-xl">{entry.title}</h3>
                  <p className="mt-2 text-sm">{entry.detail}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-sm">No communication history yet.</p>
          )}
        </div>
      </Card>
    </div>
  );
}
