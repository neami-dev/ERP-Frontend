// Matches the error shape the backend always returns, documented in the
// backend audit: { statusCode, error, message, details?, path, timestamp }.
export type ApiErrorShape = {
  statusCode: number;
  error: string;
  message: string;
  details?: string[];
  path: string;
  timestamp: string;
};

export function getErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "message" in error) {
    const message = (error as ApiErrorShape).message;
    if (typeof message === "string") return message;
  }
  return "Something went wrong. Please try again.";
}

// A role that can't read a resource gets a 403 with the same shape as any
// other error - this just tells the caller which empty state to show instead
// of the normal "nothing here yet" one.
export function isForbidden(error: unknown): boolean {
  return (
    !!error &&
    typeof error === "object" &&
    (error as ApiErrorShape).statusCode === 403
  );
}
