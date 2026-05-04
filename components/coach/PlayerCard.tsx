"use client";

import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { getAttentionReasons, playerNeedsAttention } from "@/lib/coach/insights";
import type { CoachDashboardView, CoachPlayer } from "@/lib/coach/types";

type PlayerCardProps = {
  isSelected: boolean;
  onOpen: (view: CoachDashboardView) => void;
  player: CoachPlayer;
};

export function PlayerCard({ isSelected, onOpen, player }: PlayerCardProps) {
  const needsAttention = playerNeedsAttention(player);
  const reasons = getAttentionReasons(player);

  return (
    <Card
      className={`p-4 transition ${
        isSelected ? "border-brand-orange/60 bg-brand-orange/10" : "hover:border-brand-orange/30"
      }`}
    >
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-xl">{player.name}</h3>
            <StatusBadge status={player.status} />
            {needsAttention ? <StatusBadge status="ATTENTION" /> : null}
          </div>
          <p className="mt-2 text-sm">{player.currentPlan}</p>
          <p className="mt-1 text-xs text-surface-muted">Last activity: {player.lastActivity}</p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3 xl:w-[30rem]">
          <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
            <div className="text-xs font-black uppercase text-surface-muted">Completion</div>
            <div className="mt-1 text-lg font-black text-white">{player.weeklyCompletion}%</div>
          </div>
          <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
            <div className="text-xs font-black uppercase text-surface-muted">Readiness</div>
            <div className="mt-1 text-lg font-black text-white">{player.readinessAverage}/10</div>
          </div>
          <div className="rounded-md border border-white/10 bg-white/[0.03] p-3">
            <div className="text-xs font-black uppercase text-surface-muted">Missed</div>
            <div className="mt-1 text-lg font-black text-white">{player.missedSessions}</div>
          </div>
        </div>
      </div>

      {reasons.length > 0 ? (
        <div className="mt-4 flex flex-wrap gap-2">
          {reasons.map((reason) => (
            <span
              className="rounded-md border border-brand-orange/30 bg-brand-orange/10 px-2.5 py-1 text-xs font-bold text-brand-orange"
              key={reason}
            >
              {reason}
            </span>
          ))}
        </div>
      ) : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <Button onClick={() => onOpen("PROFILE")} type="button" variant={isSelected ? "primary" : "secondary"}>
          View Profile
        </Button>
        <Button onClick={() => onOpen("COMMUNICATION")} type="button" variant="secondary">
          Open Communication
        </Button>
        <Button onClick={() => onOpen("PROGRESS")} type="button" variant="secondary">
          View Progress
        </Button>
      </div>
    </Card>
  );
}
