import React from 'react'

interface SaveButtonProps {
  onSave: () => void;
  disableSave?: boolean;
}

const SaveButton = ({
  onSave,
  disableSave = false
}: SaveButtonProps) => {
  return (
    <div>
      <button
        type="button"
        disabled={disableSave}
        onClick={onSave}
        className={`px-4 py-2 text-sm text-white rounded-4xl 
          ${disableSave
            ? "bg-gray-400 border-gray-400 cursor-not-allowed"
            : "bg-gradient-to-r from-[#2d71a2] to-[#9193de] border-0 hover:opacity-90 hover:cursor-pointer"
          }`}
      >
        Save
      </button>
    </div>
  )
}

export default SaveButton
