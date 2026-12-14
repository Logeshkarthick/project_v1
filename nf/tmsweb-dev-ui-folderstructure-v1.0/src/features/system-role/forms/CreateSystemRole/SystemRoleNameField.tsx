
"use client";

import TextInput from "@/shared/components/Inputs/TextInput";

type Props = {
  value: string;
  onChange: (val: string) => void;
};

export default function SystemRoleNameField({ value, onChange }: Props) {
  return (
    <TextInput
      label="System role name"
      value={value}
      onChange={onChange}
      required
      placeholder="Enter system role name"
    />
  );
}
