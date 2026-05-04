import type { Role } from "@prisma/client";

export type JwtPayload = {
  sessionId: string;
  userId: string;
  role: Role;
  username: string;
};
