import React from "react";

interface AssignWorkforceButtonProps {
    onAssign: () => void;
    disableAssign?: boolean;
}

const AssignWorkforceButton = ({
    onAssign,
    disableAssign = false,
}: AssignWorkforceButtonProps) => {
    return (
        <div>
        <button
          type="button"
          disabled={disableAssign}
          onClick={onAssign}
          className={`px-4 py-2 text-sm text-white border rounded-4xl
            ${disableAssign
              ? "bg-gray-400 border-gray-400 cursor-not-allowed"
              : [
                  // Gradient background
                  "bg-gradient-to-b from-[#2D71A2] to-[#9193DE]",
                  // Remove solid border and use subtle outline
                  "border-transparent",
                  // Hover state (slightly darker)
                  "hover:from-[#265f88] hover:to-[#7e81d1] hover:cursor-pointer",
                  // Focus ring for accessibility
                  "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#2D71A2]"
                ].join(" ")
            }`}
          aria-disabled={disableAssign ? "true" : "false"}
        >
          Assign Workforce
        </button>
      </div>
    );
};

export default AssignWorkforceButton;
