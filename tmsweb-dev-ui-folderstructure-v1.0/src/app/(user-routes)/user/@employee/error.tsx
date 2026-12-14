"use client";

export default function EmployeeError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div>
      <h2>Failed to load employee</h2>

      <button onClick={reset}>Retry</button>
    </div>
  );
}
