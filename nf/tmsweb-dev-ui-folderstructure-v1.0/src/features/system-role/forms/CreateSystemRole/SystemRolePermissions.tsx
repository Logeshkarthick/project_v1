
"use client";

import { useMemo, useState } from "react";
import { Checkbox, FormControlLabel, TextField, InputAdornment, IconButton } from "@mui/material";
import { Search } from "lucide-react";
import { PermissionGroup } from "@/constants/APIConstants/systemRole/SystemRoleConstants";

type Props = {
  groups: PermissionGroup[];
  selected: string[];
  onChange: (next: string[]) => void;
};

export default function SystemRolePermissions({ groups, selected, onChange }: Props) {
  const [search, setSearch] = useState("");

  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const filteredGroups = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return groups;

    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter((i) => i.label.toLowerCase().includes(q)),
      }))
      .filter((g) => g.items.length > 0);
  }, [groups, search]);

  const toggle = (key: string, checked: boolean) => {
    const next = new Set(selectedSet);
    if (checked) next.add(key);
    else next.delete(key);
    onChange(Array.from(next));
  };

  return (
    <div className="pt-2">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-black">Permission</h2>

        <TextField
          size="small"
          placeholder="Search permissions"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ width: 280 }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton edge="end" size="small">
                  <Search size={18} />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </div>

      <div className="space-y-4">
        {filteredGroups.map((group) => (
          <div key={group.group} className="border border-gray-200 rounded-lg p-4">
            <div className="font-semibold text-sm text-black mb-2">{group.group}</div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
              {group.items.map((p) => (
                <FormControlLabel
                  key={p.key}
                  control={
                    <Checkbox
                      size="small"
                      checked={selectedSet.has(p.key)}
                      onChange={(e) => toggle(p.key, e.target.checked)}
                    />
                  }
                  label={<span className="text-sm">{p.label}</span>}
                />
              ))}
            </div>
          </div>
        ))}

        {filteredGroups.length === 0 && (
          <div className="text-sm text-gray-500 border border-dashed border-gray-300 rounded-lg p-4">
            No permissions matched your search.
          </div>
        )}
      </div>
    </div>
  );
}
