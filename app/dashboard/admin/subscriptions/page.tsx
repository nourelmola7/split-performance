import type { Metadata } from "next";

import { SubscriptionsManagement } from "@/components/admin/SubscriptionsManagement";

export const metadata: Metadata = {
  title: "Subscriptions"
};

export default function AdminSubscriptionsPage() {
  return <SubscriptionsManagement />;
}
