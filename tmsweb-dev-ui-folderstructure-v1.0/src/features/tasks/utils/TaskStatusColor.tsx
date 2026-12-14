/** Map status text to Tailwind chip classes (case-insensitive, substring match) */
// export const getStatusClasses = (raw?: string) => {
//   const s = String(raw ?? "").toLowerCase();

//   if (s.includes("new")) {
//     // New → light blue
//     return "bg-sky-100 text-sky-700 ring-1 ring-sky-200";
//   }
//   if (
//     s.includes("inprogress") ||
//     s.includes("in progress") ||
//     s.includes("wip")
//   ) {
//     // Inprogress → violet
//     return "bg-violet-100 text-violet-700 ring-1 ring-violet-200";
//   }
//   if (s.includes("completed") || s.includes("done")) {
//     return "bg-green-100 text-green-700 ring-1 ring-green-200";
//   }
//   if (s.includes("closed")) {
//     return "bg-gray-100 text-gray-700 ring-1 ring-gray-200";
//   }
//   if (s.includes("carried") || s.includes("carry")) {
//     return "bg-amber-100 text-amber-800 ring-1 ring-amber-200";
//   }
//   if (s.includes("onhold") || s.includes("on hold") || s.includes("hold")) {
//     return "bg-yellow-100 text-yellow-800 ring-1 ring-yellow-200";
//   }
//   if (s.includes("deffered") || s.includes("deferred") || s.includes("defer")) {
//     return "bg-orange-100 text-orange-800 ring-1 ring-orange-200";
//   }

//   // Fallback
//   return "bg-slate-100 text-slate-700 ring-1 ring-slate-200";
// };

export const getStatusClasses = (raw?: string) => {
  const s = String(raw ?? "").toLowerCase();

  if (s.includes("new")) {
    return "bg-[#D1E9FF] text-[#175CD3]"; // light blue
  }

  if (
    s.includes("inprogress") ||
    s.includes("in progress") ||
    s.includes("wip") ||
    s.includes("in-progress")
  ) {
    return "bg-[#E9D7FE] text-[#6941C6]"; // purple
  }

  if (s.includes("completed")) {
    return "bg-green-100 text-green-700";
  }

  if (s.includes("closed")) {
    return "bg-gray-100 text-gray-700";
  }

  if (s.includes("carried")) {
    return "bg-amber-100 text-amber-800";
  }

  if (s.includes("onhold") || s.includes("on hold") || s.includes("on-hold")) {
    return "bg-yellow-100 text-yellow-800";
  }

  if (s.includes("deffered") || s.includes("deferred")) {
    return "bg-orange-100 text-orange-800";
  }

  return "bg-slate-100 text-slate-700";
};