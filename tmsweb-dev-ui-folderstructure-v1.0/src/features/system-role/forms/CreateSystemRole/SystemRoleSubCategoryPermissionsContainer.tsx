
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import { Search } from "lucide-react";

import { showToast } from "@/shared/Toast/toast";
import { permissionService } from "@/features/system-role/services/systemRoleService";

type Props = {
  selected: string[];                 // permission IDs
  onChange: (next: string[]) => void; // update permission IDs
};

type NormalizedCategory = { id: string; name: string; active: boolean };
type NormalizedSubCategory = {
  id: string;
  name: string;
  active: boolean;
  permissionCategoryId: string;
};
type NormalizedPermission = {
  id: string;
  name: string;
  active: boolean;
  categoryId: string;
  subCategoryId: string | null;
};

const GENERAL_SUBCATEGORY_ID = "__general__";
const GENERAL_SUBCATEGORY_NAME = "General";

export default function SystemRoleSubCategoryPermissionsContainer({
  selected,
  onChange,
}: Props) {
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");

  const [categories, setCategories] = useState<NormalizedCategory[]>([]);
  const [subCategories, setSubCategories] = useState<NormalizedSubCategory[]>([]);
  const [permissions, setPermissions] = useState<NormalizedPermission[]>([]);

  const toastShownRef = useRef(false);

  const selectedSet = useMemo(() => new Set(selected), [selected]);

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [cats, subs, perms] = await Promise.all([
        permissionService.getCategories(),
        permissionService.getSubCategories(),
        permissionService.getPermissions(),
      ]);

      const normalizedCategories: NormalizedCategory[] = cats
        .map((c) => ({
          id: String((c.id ?? c._id ?? "")).trim(),
          name: c.name,
          active: c.active,
        }))
        .filter((c) => c.id && c.active)
        .sort((a, b) => a.name.localeCompare(b.name));

      const normalizedSubCategories: NormalizedSubCategory[] = subs
        .map((s) => ({
          id: String((s.id ?? s._id ?? "")).trim(),
          name: s.name,
          active: s.active,
          permissionCategoryId: String(s.permissionCategoryId ?? "").trim(),
        }))
        .filter((s) => s.id && s.permissionCategoryId && s.active)
        .sort((a, b) => a.name.localeCompare(b.name));

      const normalizedPermissions: NormalizedPermission[] = perms
        .map((p) => ({
          id: String((p.id ?? p._id ?? "")).trim(),
          name: p.name,
          active: p.active,
          categoryId: String(p.categoryId ?? "").trim(),
          subCategoryId: p.subCategoryId ? String(p.subCategoryId).trim() : null,
        }))
        .filter((p) => p.id && p.categoryId && p.active)
        .sort((a, b) => a.name.localeCompare(b.name));

      setCategories(normalizedCategories);
      setSubCategories(normalizedSubCategories);
      setPermissions(normalizedPermissions);
    } catch (err) {
      console.error("Failed to load permission hierarchy", err);
      if (!toastShownRef.current) {
        showToast("error", "Failed to load permissions");
        toastShownRef.current = true;
      }
    } finally {
      setLoading(false);
    }
  };

  const togglePermission = (permissionId: string, checked: boolean) => {
    const next = new Set(selectedSet);
    if (checked) next.add(permissionId);
    else next.delete(permissionId);
    onChange(Array.from(next));
  };

  /**
   * Build a nested structure:
   * Category -> (SubCategory -> Permissions)
   * Also handle permissions with subCategoryId == null under "General".
   */
  const hierarchy = useMemo(() => {
    const q = search.trim().toLowerCase();

    // CategoryId -> subcategories[]
    const subByCategory = new Map<string, NormalizedSubCategory[]>();
    for (const s of subCategories) {
      if (!subByCategory.has(s.permissionCategoryId)) subByCategory.set(s.permissionCategoryId, []);
      subByCategory.get(s.permissionCategoryId)!.push(s);
    }

    // CategoryId -> { subId -> permissions[] }
    const permsByCategorySub = new Map<string, Map<string, NormalizedPermission[]>>();

    for (const p of permissions) {
      // Search filtering (by permission name)
      if (q && !p.name.toLowerCase().includes(q)) continue;

      const subId = p.subCategoryId ?? GENERAL_SUBCATEGORY_ID;

      if (!permsByCategorySub.has(p.categoryId)) permsByCategorySub.set(p.categoryId, new Map());
      const subMap = permsByCategorySub.get(p.categoryId)!;

      if (!subMap.has(subId)) subMap.set(subId, []);
      subMap.get(subId)!.push(p);
    }

    // Build final structure for rendering
    return categories.map((cat) => {
      const catSubCategories = subByCategory.get(cat.id) ?? [];
      const subMap = permsByCategorySub.get(cat.id) ?? new Map<string, NormalizedPermission[]>();

      // Ensure "General" appears if there are general permissions
      const hasGeneral = subMap.has(GENERAL_SUBCATEGORY_ID);

      const subSections = [
        ...(hasGeneral
          ? [{
              id: GENERAL_SUBCATEGORY_ID,
              name: GENERAL_SUBCATEGORY_NAME,
            }]
          : []),
        ...catSubCategories.map((s) => ({ id: s.id, name: s.name })),
      ]
        .map((sub) => ({
          ...sub,
          permissions: (subMap.get(sub.id) ?? []).sort((a, b) => a.name.localeCompare(b.name)),
        }))
        // During search, hide empty sub-sections; when not searching, show empty sub-sections too
        .filter((sub) => (q ? sub.permissions.length > 0 : true));

      // During search, hide categories with no visible sub-sections
      const showCategory = q ? subSections.some((s) => s.permissions.length > 0) : true;

      return {
        categoryId: cat.id,
        categoryName: cat.name,
        showCategory,
        subSections,
      };
    }).filter((c) => c.showCategory);
  }, [categories, subCategories, permissions, search]);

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

      {loading && hierarchy.length === 0 ? (
        <div className="text-sm text-gray-500 border border-gray-200 rounded-lg p-4">
          Loading permissions...
        </div>
      ) : (
        <div className="space-y-6">
          {hierarchy.map((cat) => (
            <div key={cat.categoryId} className="border border-gray-200 rounded-lg p-4">
              {/* Category Header */}
              <div className="font-bold text-sm text-black mb-3">
                {cat.categoryName}
              </div>

              {/* Subcategory Sections */}
              <div className="space-y-4">
                {cat.subSections.length === 0 ? (
                  <div className="text-sm text-gray-500 border border-dashed border-gray-300 rounded-lg p-4">
                    No permissions available under this category.
                  </div>
                ) : (
                  cat.subSections.map((sub) => (
                    <div key={sub.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div className="font-semibold text-sm text-black mb-2">
                        {sub.name}
                      </div>

                      {sub.permissions.length === 0 ? (
                        <div className="text-sm text-gray-500">
                          No permissions under this subcategory.
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
                          {sub.permissions.map((p) => (
                            <FormControlLabel
                              key={p.id}
                              control={
                                <Checkbox
                                  size="small"
                                  checked={selectedSet.has(p.id)}
                                  onChange={(e) => togglePermission(p.id, e.target.checked)}
                                />
                              }
                              label={<span className="text-sm">{p.name}</span>}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}

          {hierarchy.length === 0 && (
            <div className="text-sm text-gray-500 border border-dashed border-gray-300 rounded-lg p-4">
              No permissions matched your search.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
