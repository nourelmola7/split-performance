import type { Metadata } from "next";

import { CoachDashboard } from "@/components/coach/CoachDashboard";

export const metadata: Metadata = {
  title: "Coach Dashboard"
};

export default function CoachDashboardPage() {
  return <CoachDashboard />;
}
