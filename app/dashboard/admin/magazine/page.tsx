import type { Metadata } from "next";

import { AdminMagazineManager } from "@/components/admin/magazine/AdminMagazineManager";

export const metadata: Metadata = {
  title: "Admin Magazine"
};

export default function AdminMagazinePage() {
  return <AdminMagazineManager />;
}
