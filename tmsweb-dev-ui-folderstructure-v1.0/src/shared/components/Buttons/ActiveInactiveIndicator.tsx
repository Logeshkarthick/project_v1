"use client";

interface ActiveInactiveIndicatorProps {
  active?: boolean;
}

const ActiveInactiveIndicator = ({ active }: ActiveInactiveIndicatorProps) => {
  return (
    <div
      aria-disabled="true"
      className={`
        relative flex items-center justify-between w-24 px-2 py-1 mt-2.5 -ml-1
        rounded-full border select-none
        transition-colors duration-200
        pointer-events-none
        ${
          active
            ? "bg-[#0077b6] border-[#0077b6] text-white"
            : "bg-gray-200 border-gray-300 text-[#0077b6]"
        }
      `}
    >
      <span
        className={`flex-1 font-medium text-sm ${
          active ? "text-left pl-3" : "text-right pr-2"
        }`}
      >
        {active ? "Active" : "Inactive"}
      </span>

      <span
        className={`
          absolute w-5 h-5 bg-white rounded-full shadow
          transition-all duration-200
          ${active ? "right-1" : "left-1"}
        `}
      />
    </div>
  );
};

export default ActiveInactiveIndicator;