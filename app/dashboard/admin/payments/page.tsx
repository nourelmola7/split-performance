import type { Metadata } from "next";

import { PaymentsManagement } from "@/components/admin/PaymentsManagement";

export const metadata: Metadata = {
  title: "Payments"
};

export default function AdminPaymentsPage() {
  return <PaymentsManagement />;
}
