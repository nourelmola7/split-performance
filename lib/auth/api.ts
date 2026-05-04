import type { AuthUser } from "@/lib/auth/types";

type LoginCredentials = {
  password: string;
  username: string;
};

type LoginResult = {
  user: AuthUser;
};

export async function loginWithApi(credentials: LoginCredentials): Promise<LoginResult> {
  if (!credentials.username.trim() || !credentials.password.trim()) {
    throw new Error("Username and password are required");
  }

  let response: Response;

  try {
    response = await fetch("/api/auth/login", {
      body: JSON.stringify({
        password: credentials.password,
        username: credentials.username
      }),
      headers: {
        "Content-Type": "application/json"
      },
      method: "POST"
    });
  } catch {
    throw new Error("Unable to connect to authentication service");
  }

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error("Invalid username or password");
    }

    let serverMessage: string | null = null;

    try {
      const responseBody = (await response.json()) as Record<string, unknown>;
      const message = responseBody.message ?? responseBody.error;

      if (typeof message === "string" && message.length > 0) {
        serverMessage = message;
      }

      if (Array.isArray(message) && typeof message[0] === "string") {
        serverMessage = message[0];
      }
    } catch {
      serverMessage = null;
    }

    throw new Error(serverMessage ?? "Unable to authenticate with the server");
  }

  const responseBody = (await response.json()) as unknown;
  const user =
    responseBody &&
    typeof responseBody === "object" &&
    "data" in responseBody &&
    responseBody.data &&
    typeof responseBody.data === "object" &&
    "user" in responseBody.data
      ? (responseBody.data.user as AuthUser | undefined)
      : undefined;

  if (!user) {
    throw new Error("Unable to resolve the authenticated user");
  }

  return {
    user
  };
}
