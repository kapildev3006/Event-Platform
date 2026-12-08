import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { OrganizationDTO } from "./types";

const COOKIE_NAME = "gatherly_token";

/**
 * Fetches the currently signed-in organization from the Express backend
 * using the incoming request's httpOnly session cookie.
 */
export async function getServerSession(): Promise<OrganizationDTO | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const backendUrl = process.env.BACKEND_URL || "http://localhost:4000";

  try {
    const response = await fetch(`${backendUrl}/api/auth/me`, {
      method: "GET",
      headers: {
        cookie: `${COOKIE_NAME}=${token}`,
      },
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    return (data?.organization as OrganizationDTO) ?? null;
  } catch {
    return null;
  }
}

export async function requireServerSession(): Promise<OrganizationDTO> {
  const organization = await getServerSession();
  if (!organization) {
    redirect("/login");
  }
  return organization;
}

/**
 * Server-side authenticated GET helper for Next.js Server Components.
 */
export async function serverBackendGet<T>(path: string): Promise<T> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  const backendUrl = process.env.BACKEND_URL || "http://localhost:4000";

  const response = await fetch(`${backendUrl}${path}`, {
    method: "GET",
    headers: token ? { cookie: `${COOKIE_NAME}=${token}` } : {},
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof data?.error === "string"
        ? data.error
        : `Request failed with status ${response.status}`
    );
  }

  return data as T;
}
