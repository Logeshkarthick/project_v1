"use client";

import { useState, useEffect } from "react";
import TextInput from "@/shared/components/Inputs/TextInput";

interface RenameDialogProps {
  open: boolean;
  initialValue?: string;
  onCancel: () => void;
  onSave: (value: string) => void;
  title?: string;
  label?: string;
}

const RenameDialog = ({
  open,
  initialValue,
  onCancel,
  onSave,
  title = "Rename Item",
  label = "Name",
}: RenameDialogProps) => {
  const [value, setValue] = useState(initialValue ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setValue(initialValue ?? "");
    }
  }, [open, initialValue]);

  if (!open) return null;
  const trimmedValue = value.trim();
  const disableSave = value.trim() === "";

  const handleSave = async () => {
    if (disableSave) return;

    try {
      setSaving(true);
      await onSave(trimmedValue);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center backdrop-blur-[3PX] bg-white/40">
      <div className="bg-gray-50 rounded-lg shadow-lg w-96 p-6">
        <h2 className="text-lg text-black font-semibold mb-4 text-left">
          {title}
        </h2>

        <TextInput
          label={label}
          value={value}
          onChange={setValue}
          required
          placeholder={`Enter ${label.toLowerCase()}`}
        />

        <div className="flex justify-end gap-3 mt-5">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 text-sm border border-[#0077b6] text-[#0077b6] hover:cursor-pointer rounded-4xl hover:bg-blue-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={disableSave}
            onClick={() => onSave(value)}
            className={`px-4 py-2 text-sm text-white border rounded-4xl ${
              disableSave
                ? "bg-gray-400 border-gray-400 cursor-not-allowed"
                : "bg-[#0077b6] border-[#0077b6] hover:bg-[#005f8a] hover:cursor-pointer"
            }`}
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default RenameDialog;
