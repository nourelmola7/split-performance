"use client";

import { SelectField } from "@/components/admin/SelectField";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import type { AdminPlayer } from "@/lib/admin/types";
import { cn } from "@/lib/utils/cn";
import type { WorkoutPlan } from "@/lib/plans/types";

type PlanCardProps = {
  isActive: boolean;
  onAssignTemplate: (playerId: string) => void;
  onSelect: () => void;
  onToggleTemplate: (isTemplate: boolean) => void;
  onUpdateName: (name: string) => void;
  plan: WorkoutPlan;
  players: AdminPlayer[];
};

export function PlanCard({
  isActive,
  onAssignTemplate,
  onSelect,
  onToggleTemplate,
  onUpdateName,
  plan,
  players
}: PlanCardProps) {
  return (
    <Card
      className={cn(
        "p-4 transition",
        isActive ? "border-brand-orange/60 bg-brand-orange/10" : "hover:border-brand-orange/30"
      )}
    >
      <div className="flex flex-col gap-4">
        {isActive ? (
          <Input
            id={`${plan.id}-name`}
            label="Plan Name"
            onChange={(event) => onUpdateName(event.target.value)}
            value={plan.name}
          />
        ) : (
          <div>
            <div className="font-black text-white">{plan.name}</div>
            <p className="mt-1 text-sm">
              {plan.months.length} months -{" "}
              {plan.months.reduce((total, month) => total + month.weeks.length, 0)} weeks
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          {plan.isTemplate ? <StatusBadge status="TEMPLATE" /> : null}
          {plan.assignedPlayerId ? <StatusBadge status="ASSIGNED" /> : null}
          <label className="flex items-center gap-2 text-sm font-semibold text-white">
            <input
              checked={plan.isTemplate}
              className="h-4 w-4 accent-brand-orange"
              onChange={(event) => onToggleTemplate(event.target.checked)}
              type="checkbox"
            />
            Save as template
          </label>
        </div>

        {plan.isTemplate ? (
          <SelectField
            id={`${plan.id}-assign`}
            label="Assign Template To Player"
            onChange={(event) => onAssignTemplate(event.target.value)}
            options={[
              { label: "Not assigned", value: "" },
              ...players.map((player) => ({ label: player.name, value: player.id }))
            ]}
            value={plan.assignedPlayerId ?? ""}
          />
        ) : null}

        <Button onClick={onSelect} type="button" variant={isActive ? "primary" : "secondary"}>
          {isActive ? "Editing" : "Open Builder"}
        </Button>
      </div>
    </Card>
  );
}
