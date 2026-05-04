import type { Metadata } from "next";

import { ActivityLogs } from "@/components/admin/ActivityLogs";

export const metadata: Metadata = {
  title: "Activity Logs"
};

export default function AdminActivityPage() {
  return <ActivityLogs />;
}
