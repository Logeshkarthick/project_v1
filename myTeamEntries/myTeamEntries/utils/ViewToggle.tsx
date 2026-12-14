import React from "react";

interface ViewToggleSwitchProps {
  groupMode: "PROJECT" | "WORKFORCE";
  setGroupMode: (mode: "PROJECT" | "WORKFORCE") => void;
}

function ViewToggleSwitch({ groupMode, setGroupMode }: ViewToggleSwitchProps) {
  const isProject = groupMode === "PROJECT";

  const toggleView = () => {
    setGroupMode(isProject ? "WORKFORCE" : "PROJECT");
  };

  return (
    <div className="inline-flex items-center gap-3">
      <span
        className={`text-sm transition-colors ${isProject ? "text-blue-600 font-medium" : "text-slate-400"}`}
      >
        Project
      </span>

      <button
        onClick={toggleView}
        className="relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none"
        style={{ backgroundColor: isProject ? "#3b82f6" : "#e2e8f0" }}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform duration-200 ease-in-out ${
            isProject ? "translate-x-0.5" : "translate-x-4.5"
          }`}
        />
      </button>

      <span
        className={`text-sm transition-colors ${!isProject ? "text-blue-600 font-medium" : "text-slate-400"}`}
      >
        Workforce
      </span>
    </div>
  );
}

export default ViewToggleSwitch;
