"use client";

export default function SidebarSkeleton({ expanded }: { expanded: boolean }) {
  const rows = Array.from({ length: 5 });

  return (
    <div className="px-3 mt-4 space-y-3 animate-pulse">
      {rows.map((_, i) => (
        <div
          key={i}
          className={`flex items-center ${expanded ? "gap-3" : "justify-center"} 
          rounded-xl bg-white/60 border border-gray-200 py-2 px-3`}
        >
          <div className="h-4 w-4 rounded bg-gray-300" />
          {expanded && <div className="h-3 w-32 rounded bg-gray-300" />}
        </div>
      ))}
    </div>
  );
}