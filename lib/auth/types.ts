export type UserRole = "Admin" | "Coach" | "Player";

export type AuthUser = {
  id: string;
  name: string;
  role: UserRole;
};

export const userRoles: UserRole[] = ["Admin", "Coach", "Player"];

export function isUserRole(role: unknown): role is UserRole {
  return typeof role === "string" && userRoles.includes(role as UserRole);
}
