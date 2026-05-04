import type { ReactNode } from "react";
import { cookies } from "next/headers";

import { DashboardShell } from "@/components/layout/DashboardShell";
import { AUTH_SESSION_COOKIE, parseAuthSession } from "@/lib/auth/session";

export default async function DashboardLayout({
  children
}: Readonly<{
  children: ReactNode;
}>) {
  const cookieStore = await cookies();
  const user = await parseAuthSession(cookieStore.get(AUTH_SESSION_COOKIE)?.value);

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
