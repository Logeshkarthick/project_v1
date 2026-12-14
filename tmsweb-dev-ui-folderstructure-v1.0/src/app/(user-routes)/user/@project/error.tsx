"use client";

export default function ProjectError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div>
      <h2>Failed to load projects</h2>

      <button onClick={reset}>Retry</button>
    </div>
  );
}
