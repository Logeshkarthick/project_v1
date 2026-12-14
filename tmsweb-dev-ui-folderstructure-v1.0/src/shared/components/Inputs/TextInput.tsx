"use client";

interface TextInputProps { 
  label: string; 
  value: string; 
  onChange: (value: string) => void; 
  required?: boolean; 
  placeholder?: string; 
  disabled?: boolean;
  readonly?: boolean;
  onBlur?: () => void;
} 

const TextInput = ({ 
  label, 
  value, 
  onChange, 
  required = false, 
  placeholder = "",
  disabled,
  readonly,
  onBlur,
}: TextInputProps) => { 

  return ( 
    <div>
      <label className="block text-sm text-black font-bold mb-1"> 
        {label} 
        {required && <span className="text-red-500 ml-1">*</span>} 
      </label> 

      <input 
        type="text" 
        value={value} 
        placeholder={placeholder} 
        onChange={(e) => onChange(e.target.value)} 
        onBlur={onBlur}
        className="w-full border text-black rounded px-3 py-2 text-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-black" 
        disabled={disabled || readonly}
      /> 
    </div> 
  ); 
}; 

export default TextInput;