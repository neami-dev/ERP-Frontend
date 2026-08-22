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
