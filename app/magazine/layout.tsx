import type { ReactNode } from "react";

import { PublicShell } from "@/components/layout/PublicShell";

export default function MagazineLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return <PublicShell>{children}</PublicShell>;
}
