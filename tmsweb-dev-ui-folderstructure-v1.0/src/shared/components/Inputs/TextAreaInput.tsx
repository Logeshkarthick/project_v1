"use client";

interface TextAreaInputProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
  readonly?: boolean
}

const TextAreaInput = ({
  label,
  value,
  onChange,
  required = false,
  placeholder = "",
  rows = 4,
  disabled,
  readonly
}: TextAreaInputProps) => {
  return (
    <div>
      <label className="block text-sm text-black font-bold mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>

      <textarea
        value={value}
        placeholder={placeholder}
        rows={rows}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border text-black rounded px-3 py-2 text-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-black resize-y"
        disabled={ disabled || readonly }
      />
    </div>
  );
};

export default TextAreaInput;
