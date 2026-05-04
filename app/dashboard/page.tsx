import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import {
  AUTH_SESSION_COOKIE,
  getRoleDashboardPath,
  parseAuthSession
} from "@/lib/auth/session";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const session = await parseAuthSession(cookieStore.get(AUTH_SESSION_COOKIE)?.value);

  redirect(session ? getRoleDashboardPath(session.role) : "/auth/login");
}
