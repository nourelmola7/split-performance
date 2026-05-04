import type { Metadata } from "next";

import { PlanBuilder } from "@/components/plans/PlanBuilder";

export const metadata: Metadata = {
  title: "Plan Builder"
};

export default function AdminPlansPage() {
  return <PlanBuilder ownerRole="Admin" />;
}
