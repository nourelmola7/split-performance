import type { Role } from "@prisma/client";

export type AuthenticatedUser = {
  sessionId: string;
  userId: string;
  role: Role;
  username: string;
};
