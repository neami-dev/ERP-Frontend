import { getErrorMessage, type ApiErrorShape } from "@/lib/api/error";

export function FormError({ error }: { error: unknown }) {
  if (!error) return null;

  const details = (error as Partial<ApiErrorShape>)?.details;

  return (
    <div className="rounded-sm border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
      <p>{getErrorMessage(error)}</p>
      {Array.isArray(details) && details.length > 0 && (
        <ul className="mt-1 list-inside list-disc">
          {details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
