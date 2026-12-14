"use client";

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SearchInput = ({ value, onChange, placeholder = "Search..." }: SearchInputProps) => {
  return (
    <input
      type="text"
      value={value}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      className="w-full border text-black border border-gray-300 rounded-[1.5rem] px-3 py-2 text-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-black"
    />
  );
};

export default SearchInput;
