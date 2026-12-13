import { toast } from "./toastStore";

export const accountChangedEvent = "tarasibale:account-changed";
const accountHeader = (expectedUserId?: string): Record<string, string> =>
  expectedUserId === undefined ? {} : { "X-TaraSibale-User-Id": expectedUserId };

/** Shared by normal mutations and page-exit saves so owner binding cannot drift. */
export function jsonRequest(
  body: unknown,
  method = "POST",
  expectedUserId?: string,
): RequestInit {
  return {
    credentials: "same-origin",
    method,
    headers: {
      "Content-Type": "application/json",
      ...accountHeader(expectedUserId),
    },
    body: JSON.stringify(body),
  };
}

export async function api<T>(
  path: string,
  body?: unknown,
  method = "POST",
  expectedUserId?: string,
): Promise<T> {
  try {
    const response = await fetch(
      path,
      body === undefined
        ? { credentials: "same-origin", headers: accountHeader(expectedUserId) }
        : jsonRequest(body, method, expectedUserId),
    );
    if (!response.ok) {
      const data = await response.json().catch(() => null);
      if (response.status === 409 && data?.code === "ACCOUNT_CHANGED" && expectedUserId !== undefined && typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent(accountChangedEvent, { detail: expectedUserId }));
      }
      throw new Error(
        data?.error ||
          data?.message ||
          `Request failed (${response.status}). Please try again.`,
      );
    }
    return response.status === 204 ? (undefined as T) : await response.json();
  } catch (error) {
    toast.error(errorText(error));
    throw error;
  }
}
export const errorText = (error: unknown) =>
  error instanceof Error ? error.message : "Unable to save. Please try again.";
