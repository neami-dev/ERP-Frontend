import { getErrorMessage, type ApiErrorShape } from "@/lib/api/error";

export function FormError({ error }: { error: unknown }) {
  if (!error) return null;

  const details = (error as Partial<ApiErrorShape>)?.details;

  return (
    <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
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
