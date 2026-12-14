"use client";

interface FormActionsProps {
  onSave: () => void;
  onCancel: () => void;
  disableSave?: boolean;
  loading?: boolean;
}

const FormActions = ({
  onSave,
  onCancel,
  disableSave = false,
  loading,
}: FormActionsProps) => {
  return (
    <div className="flex justify-end gap-3 -mt-2">
      {/* Cancel button */}
      <button
        type="button"
        onClick={onCancel}
        disabled={loading}
        className="px-4 py-2 text-sm border border-[#2d71a2] text-[#2d71a2] hover:cursor-pointer rounded-4xl hover:bg-blue-50"
      >
        Cancel
      </button>

      <button
        type="button"
        onClick={onSave}
        disabled={disableSave || loading}
        className={`px-4 py-2 text-sm text-white border rounded-4xl w-[68px] flex items-center justify-center
        ${(disableSave || loading)
            ? "bg-gray-400 cursor-not-allowed"
            : "bg-[#0077b6] hover:bg-[#00639a]"
          }
        `}
      >
        
        <span className={loading ? "invisible" : "visible"}>Save</span>

        {loading && (
          <span
            className="
              absolute
              w-5 h-5
              border-2 border-white/50
              border-t-white
              rounded-full
              animate-spin
            "
          />
        )}

      </button>
    </div>


  );
};

export default FormActions; 