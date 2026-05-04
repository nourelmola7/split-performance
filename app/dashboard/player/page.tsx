import type { Metadata } from "next";

import { PlayerDashboard } from "@/components/player/PlayerDashboard";

export const metadata: Metadata = {
  title: "Player Dashboard"
};

export default function PlayerDashboardPage() {
  return <PlayerDashboard />;
}
