"use client";

import React from "react";

export function BreadcrumbNav({
  projectName,
  crumbs,
  onCrumbClick,
}: {
  projectName?: string;
  crumbs: { taskId: string; name: string }[];
  onCrumbClick?: (taskId: string) => void;
}) {
  return (
    <nav className="text-sm text-slate-700">
      <ol className="flex flex-wrap items-center gap-1">
        <li className="after:mx-1 after:text-slate-400 after:content-['/']">
          <span className="font-medium">{projectName || "Project"}</span>
        </li>

        {crumbs.map((c, idx) => {
          const isLast = idx === crumbs.length - 1;
          return (
            <li
              key={c.taskId}
              className={
                !isLast
                  ? "after:mx-1 after:text-slate-400 after:content-['/']"
                  : ""
              }
            >
              {isLast ? (
                <span className="text-slate-900">
                  #{c.taskId} {c.name}
                </span>
              ) : (
                <button
                  className="text-sky-700 hover:underline"
                  onClick={() => onCrumbClick?.(c.taskId)}
                >
                  #{c.taskId} {c.name}
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
