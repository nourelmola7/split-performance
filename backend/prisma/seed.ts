import { PrismaClient, Role } from "@prisma/client";
import * as bcrypt from "bcrypt";

const prisma = new PrismaClient();
const SALT_ROUNDS = 12;

type BootstrapAdmin = {
  name: string;
  password: string;
  username: string;
};

async function seedAdminUsers() {
  const adminUsers = parseBootstrapAdmins();

  if (adminUsers.length === 0) {
    console.log("No bootstrap admin users configured. Skipping admin seed.");
    return;
  }

  for (const adminUser of adminUsers) {
    const existingUser = await prisma.user.findUnique({
      where: {
        username: adminUser.username
      },
      select: {
        id: true,
        username: true
      }
    });

    if (existingUser) {
      console.log(`Skipping ${adminUser.username}: user already exists.`);
      continue;
    }

    const hashedPassword = await bcrypt.hash(adminUser.password, SALT_ROUNDS);

    await prisma.user.create({
      data: {
        name: adminUser.name,
        username: adminUser.username,
        password: hashedPassword,
        role: Role.ADMIN
      }
    });

    console.log(`Created admin user: ${adminUser.username}`);
  }
}

function parseBootstrapAdmins(): BootstrapAdmin[] {
  const rawAdmins = process.env.BOOTSTRAP_ADMIN_USERS_JSON;

  if (!rawAdmins || rawAdmins.trim().length === 0) {
    return [];
  }

  let parsedAdmins: unknown;

  try {
    parsedAdmins = JSON.parse(rawAdmins);
  } catch {
    throw new Error("BOOTSTRAP_ADMIN_USERS_JSON must be valid JSON");
  }

  if (!Array.isArray(parsedAdmins)) {
    throw new Error("BOOTSTRAP_ADMIN_USERS_JSON must be an array");
  }

  return parsedAdmins.map((admin, index) => {
    if (!admin || typeof admin !== "object") {
      throw new Error(`Bootstrap admin at index ${index} must be an object`);
    }

    const candidate = admin as Partial<Record<keyof BootstrapAdmin, unknown>>;

    if (
      typeof candidate.name !== "string" ||
      candidate.name.trim().length < 2 ||
      typeof candidate.username !== "string" ||
      candidate.username.trim().length < 3 ||
      typeof candidate.password !== "string" ||
      candidate.password.length < 12
    ) {
      throw new Error(
        `Bootstrap admin at index ${index} requires name, username, and a password with at least 12 characters`
      );
    }

    return {
      name: candidate.name.trim(),
      username: candidate.username.trim(),
      password: candidate.password
    };
  });
}

async function main() {
  console.log("Seeding bootstrap admin users...");
  await seedAdminUsers();
  console.log("Admin seed completed.");
}

main()
  .catch((error: unknown) => {
    console.error("Admin seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
