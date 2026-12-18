interface ApiTokenResponse {
  success?: boolean;
  token?: string;
  message?: string;
}

export class ApiAuthError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiAuthError";
    this.status = status;
  }
}

export async function fetchApiToken(): Promise<string> {
  let response: Response;

  try {
    response = await fetch("/api/auth/token", {
      cache: "no-store",
      credentials: "include",
    });
  } catch {
    throw new ApiAuthError(
      "Unable to reach the authentication service. Please check your connection and try again.",
      0,
    );
  }

  const payload = (await response.json().catch(() => null)) as
    | ApiTokenResponse
    | null;

  if (!response.ok || typeof payload?.token !== "string" || !payload.token) {
    throw new ApiAuthError(
      response.status === 401
        ? "Your session has expired. Please log in again."
        : payload?.message ?? "Unable to create your API session. Please try again.",
      response.status,
    );
  }

  return payload.token;
}
