import type { Metadata } from "next";

import { PublicMagazinePage } from "@/components/magazine/PublicMagazinePage";

export const metadata: Metadata = {
  title: "Magazine"
};

export default function MagazinePage() {
  return <PublicMagazinePage />;
}
