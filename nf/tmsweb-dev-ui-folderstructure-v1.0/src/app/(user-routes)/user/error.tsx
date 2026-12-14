"use client";

export default function UsersError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div>
      <h2>Failed to load users</h2>

      <button onClick={reset}>Retry</button>
    </div>
  );
}
