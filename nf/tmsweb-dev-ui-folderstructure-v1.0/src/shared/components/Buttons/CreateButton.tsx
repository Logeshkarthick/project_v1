"use client";

import { useRouter } from "next/navigation";

interface CreateButtonProps {
  path: string;
  label?: string;
}

const CreateButton = ({ path, label = "Create" }: CreateButtonProps) => {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => router.push(path)}
      className="px-4 py-2 text-sm text-white rounded-4xl -mt-2 bg-gradient-to-r from-[#2d71a2] to-[#9193de] border-0 hover:opacity-90 hover:cursor-pointer">
      {label}
    </button>
  );
};

export default CreateButton;
