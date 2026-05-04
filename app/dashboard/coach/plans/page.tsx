import type { Metadata } from "next";

import { PlanBuilder } from "@/components/plans/PlanBuilder";

export const metadata: Metadata = {
  title: "Coach Plan Builder"
};

export default function CoachPlansPage() {
  return <PlanBuilder ownerRole="Coach" />;
}
