"use client";
import React from "react";
import { Info } from "lucide-react";

interface MappingInputProps {
  label: string;
  templatesCount: number;
  onOpen: () => void;
  disabled?: boolean,
  readonly?: boolean
}

const MappingInput = ({ label, templatesCount, onOpen }: MappingInputProps) => {
  const hasMapping = templatesCount > 0;

  return (
    <div>

      <label className="block text-sm text-black font-bold mb-2">
        {label}
      </label>

      <button
        type="button"
        onClick={onOpen}
        className="flex items-center gap-2 group  hover:cursor-pointer"
      >
        <Info size={20} className="text-black group-hover:text-[#0077b6]" />
        <span
          className="underline underline-offset-4 text-black group-hover:text-[#0077b6]"
        >
          {hasMapping
            ? ` ${templatesCount} Templates`
            : "Not Configured"}
        </span>
      </button>
    </div>
  );
};

export default MappingInput;
