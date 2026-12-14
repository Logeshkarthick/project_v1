"use client";
import { useState } from "react";

interface ActiveInactiveButtonProps {
  active?: boolean;
  onToggle?: (newState: boolean) => void;
}

const ActiveInactiveButton = ({ active, onToggle }: ActiveInactiveButtonProps) => {
  return (
    <button
      type="button"
      onClick={() => onToggle?.(!active)}
      className={`
        relative flex items-center justify-between w-24 px-2 py-1 mt-2.5 mx-auto rounded-full border hover:cursor-pointer
        transition-colors duration-200
        ${active ? "bg-[#0077b6] border-[#0077b6] text-white" : "bg-gray-200 border-gray-300 text-[#0077b6]"}
      `}
    >
      <span className={`flex-1 font-medium text-sm ${active ? "text-left pl-3" : "text-right pr-2"}`}>
        {active ? "Active" : "Inactive"}
      </span>
      <span
        className={` 
          absolute w-5 h-5 bg-white rounded-full shadow
          transition-all duration-200
          ${active ? "right-1" : "left-1"}
        `}
      />
    </button>
  );
};


export default ActiveInactiveButton;
