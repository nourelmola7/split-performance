import type { Metadata } from "next";

import { LeadsManagement } from "@/components/admin/LeadsManagement";

export const metadata: Metadata = {
  title: "Leads"
};

export default function AdminLeadsPage() {
  return <LeadsManagement />;
}
