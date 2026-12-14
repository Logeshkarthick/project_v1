'use client';

interface TextInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  disabled?: boolean;
  readonly?: boolean; // keep prop name for API compatibility
  inputClassName?: string;
}

const TextInputSLA = ({
  label,
  value,
  onChange,
  required = false,
  placeholder,
  disabled,
  readonly,
  inputClassName = "",
}: TextInputProps) => {
  return (
    <div>
      {label ? (
        <label className="block text-sm font-bold mb-1">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      ) : null}

      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={[
          "w-full",
          "h-7 px-2",
          "text-xs leading-tight text-black",
          "border rounded placeholder-gray-500",
          "bg-white",
          "focus:outline-none focus:ring-1 focus:ring-black",
          "disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed",
          inputClassName,
        ].join(" ")}
        // These hints make time entry easier and prevent typing seconds (HH:MM -> length 5).
        inputMode="numeric"
        pattern="\d{1,2}:\d{2}"
        maxLength={5}
        disabled={!!disabled}
        readOnly={!!readonly}
      />
    </div>
  );
};

export default TextInputSLA;
