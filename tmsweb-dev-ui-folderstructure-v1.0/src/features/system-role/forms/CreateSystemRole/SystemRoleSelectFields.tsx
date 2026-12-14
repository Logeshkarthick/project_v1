
"use client";

import SelectInput from "@/shared/components/Inputs/SelectInput";

type Option = { label: string; value: string };

type Props = {
  // store actual values (ids/codes) in parent
  reportsTo: string;
  onReportsToChange: (val: string) => void;

  level: string;
  onLevelChange: (val: string) => void;

  reportsToOptions: Option[];
  levelOptions: Option[];
};

export default function SystemRoleSelectFields({
  reportsTo,
  onReportsToChange,
  level,
  onLevelChange,
  reportsToOptions,
  levelOptions,
}: Props) {
  // Convert stored "value/id" => label for SelectInput display
  const reportsToLabel =
    reportsToOptions.find((o) => o.value === reportsTo)?.label ?? "Select";

  const levelLabel =
    levelOptions.find((o) => o.value === level)?.label ?? "Select";

  return (
    <>
      <SelectInput
        label="Reports to"
        // SelectInput expects label-like value; show "Select" when empty
        value={reportsToLabel}
        options={["Select", ...reportsToOptions.map((o) => o.label)]}
        onChange={(label) => {
          if (label === "Select") {
            onReportsToChange("");
            return;
          }
          const selected = reportsToOptions.find((o) => o.label === label);
          onReportsToChange(selected?.value ?? "");
        }}
        required
      />

      <SelectInput
        label="For the level"
        value={levelLabel}
        options={["Select", ...levelOptions.map((o) => o.label)]}
        onChange={(label) => {
          if (label === "Select") {
            onLevelChange("");
            return;
          }
          const selected = levelOptions.find((o) => o.label === label);
          onLevelChange(selected?.value ?? "");
        }}
        required
      />
    </>
  );
}
