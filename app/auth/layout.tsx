import type { ReactNode } from "react";

import { PublicShell } from "@/components/layout/PublicShell";

export default function AuthLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  return <PublicShell>{children}</PublicShell>;
}
