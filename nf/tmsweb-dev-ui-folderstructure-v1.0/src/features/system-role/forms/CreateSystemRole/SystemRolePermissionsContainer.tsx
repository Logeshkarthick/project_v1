"use client";
 
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  TextField,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import { Search, Filter, Check } from "lucide-react"; 
import { showToast } from "@/shared/Toast/toast";
import { systemRoleService } from "@/features/system-role/services/systemRoleService";
 

type SelectedPermission = { permissionId: string; permissionCategoryId?: string; permissionSubCategoryId?: string | null; };
type Category = { id: string; permissionCategoryName: string; active: boolean; };
type SubCategory = { id: string; permissionCategoryId: string; permissionSubCategoryName: string; active: boolean; };
type Permission = { id: string; permissionName: string; active: boolean; permissionCategoryId: string; permissionSubCategoryId: string | null; };
 
const GENERAL_SUBCATEGORY_ID = "__general__";
 

const CATEGORY_ORDER = ["Projects", "Workforce", "Issues", "Tags", "Time entries", "System settings", "Project workforce", "Release version", "Project settings", "Project templates"];
const SUB_CATEGORY_ORDER = ["System role", "Custom fields", "Templates", "Project role-template mapping"];
 
export default function SystemRolePermissionsContainer({ selected, onChange }: { selected: SelectedPermission[], onChange: (n: SelectedPermission[]) => void }) {
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<SubCategory[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  
  
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [filterType, setFilterType] = useState<"all" | "category" | "subcategory" | "permission">("all");
 
  const selectedSet = useMemo(() => new Set(selected.map((p) => p.permissionId)), [selected]);
 
  useEffect(() => { loadAll(); }, []);
 
  const loadAll = async () => {
    setLoading(true);
    try {
      const [cats, subs, perms] = await Promise.all([
        systemRoleService.getCategories(),
        systemRoleService.getSubCategories(),
        systemRoleService.getPermissions(),
      ]);
      setCategories(cats || []);
      setSubCategories(subs || []);
      setPermissions(perms || []);
    } catch (err) {
      showToast("error", "Failed to load permissions");
    } finally {
      setLoading(false);
    }
  };
 
  const togglePermission = (permission: Permission, checked: boolean) => {
    const exists = selected.some((p) => p.permissionId === permission.id);
    if (checked && !exists) {
      onChange([...selected, { permissionId: permission.id, permissionCategoryId: permission.permissionCategoryId, permissionSubCategoryId: permission.permissionSubCategoryId }]);
    } else {
      onChange(selected.filter((p) => p.permissionId !== permission.id));
    }
  };
 
  const hierarchy = useMemo(() => {
    const q = search.trim().toLowerCase();
 
    // Advanced Filtering based on selected filterType
    const matchingCategoryIds = new Set(
      categories.filter(c => (filterType === "all" || filterType === "category") && c.permissionCategoryName.toLowerCase().includes(q)).map(c => c.id)
    );
    const matchingSubCategoryIds = new Set(
      subCategories.filter(s => (filterType === "all" || filterType === "subcategory") && s.permissionSubCategoryName.toLowerCase().includes(q)).map(s => s.id)
    );
 
    const visiblePermissions = permissions.filter((p) => {
      if (!q) return true;
      const matchesName = (filterType === "all" || filterType === "permission") && p.permissionName.toLowerCase().includes(q);
      const matchesCat = matchingCategoryIds.has(p.permissionCategoryId);
      const matchesSub = p.permissionSubCategoryId ? matchingSubCategoryIds.has(p.permissionSubCategoryId) : false;
      return matchesName || matchesCat || matchesSub;
    });
 
    // ... (Grouping Logic into permMap and subByCategory remains the same as your source)
    const permMap = new Map<string, Map<string, Permission[]>>();
    for (const p of visiblePermissions) {
      const subId = p.permissionSubCategoryId ?? GENERAL_SUBCATEGORY_ID;
      if (!permMap.has(p.permissionCategoryId)) permMap.set(p.permissionCategoryId, new Map());
      const subMap = permMap.get(p.permissionCategoryId)!;
      if (!subMap.has(subId)) subMap.set(subId, []);
      subMap.get(subId)!.push(p);
    }
 
    const subByCategory = new Map<string, SubCategory[]>();
    for (const s of subCategories) {
      if (!subByCategory.has(s.permissionCategoryId)) subByCategory.set(s.permissionCategoryId, []);
      subByCategory.get(s.permissionCategoryId)!.push(s);
    }
 
    return categories
      .sort((a, b) => {
        const idxA = CATEGORY_ORDER.indexOf(a.permissionCategoryName);
        const idxB = CATEGORY_ORDER.indexOf(b.permissionCategoryName);
        return (idxA > -1 ? idxA : 99) - (idxB > -1 ? idxB : 99);
      })
      .map((cat) => {
        const subMap = permMap.get(cat.id) ?? new Map<string, Permission[]>();
        const sections: any[] = [];
        if (subMap.has(GENERAL_SUBCATEGORY_ID)) {
          sections.push({ id: GENERAL_SUBCATEGORY_ID, name: "", perms: subMap.get(GENERAL_SUBCATEGORY_ID)! });
        }
        const subsForCat = (subByCategory.get(cat.id) ?? []).sort((a,b) => {
            const idxA = SUB_CATEGORY_ORDER.indexOf(a.permissionSubCategoryName);
            const idxB = SUB_CATEGORY_ORDER.indexOf(b.permissionSubCategoryName);
            return (idxA > -1 ? idxA : 99) - (idxB > -1 ? idxB : 99);
        });
        for (const sub of subsForCat) {
          const permsForSub = subMap.get(sub.id) ?? [];
          if (q && permsForSub.length === 0 && !matchingSubCategoryIds.has(sub.id)) continue;
          sections.push({ id: sub.id, name: sub.permissionSubCategoryName, perms: permsForSub });
        }
        if (sections.every(s => s.perms.length === 0) && !matchingCategoryIds.has(cat.id)) return null;
        return { id: cat.id, name: cat.permissionCategoryName, sections };
      })
      .filter(Boolean);
  }, [categories, subCategories, permissions, search, filterType]);
 
  return (
    <div className="pt-2">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-black">Permission</h2>
        <div className="flex items-center gap-2">
          <TextField
            size="small"
            placeholder={`Search ${filterType === 'all' ? 'Everything' : filterType}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ width: 320 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <IconButton
                    size="small"
                    onClick={(e) => setAnchorEl(e.currentTarget)}
                    color={filterType !== "all" ? "primary" : "default"}
                  >
                    <Filter size={18} />
                  </IconButton>
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                   <Search size={18} className="text-gray-400" />
                </InputAdornment>
              ),
            }}
          />
          
          {/* Filter Menu */}
          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={() => setAnchorEl(null)}
          >
            <MenuItem onClick={() => { setFilterType("all"); setAnchorEl(null); }}>
              <ListItemIcon>{filterType === "all" && <Check size={16} />}</ListItemIcon>
              <ListItemText>All Fields</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => { setFilterType("category"); setAnchorEl(null); }}>
              <ListItemIcon>{filterType === "category" && <Check size={16} />}</ListItemIcon>
              <ListItemText>Category Only</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => { setFilterType("subcategory"); setAnchorEl(null); }}>
              <ListItemIcon>{filterType === "subcategory" && <Check size={16} />}</ListItemIcon>
              <ListItemText>Sub-category Only</ListItemText>
            </MenuItem>
            <MenuItem onClick={() => { setFilterType("permission"); setAnchorEl(null); }}>
              <ListItemIcon>{filterType === "permission" && <Check size={16} />}</ListItemIcon>
              <ListItemText>Permission Only</ListItemText>
            </MenuItem>
          </Menu>
        </div>
      </div>
 
      {loading ? (
        <div className="text-sm text-gray-500 p-4">Loading...</div>
      ) : (
        <div className="space-y-6">
          {hierarchy.map((cat: any) => (
            <div key={cat.id} className="border border-gray-200 rounded-lg p-4">
              <div className="font-semibold text-sm text-black mb-3">{cat.name}</div>
              <div className="space-y-4">
                {cat.sections.map((sub: any) => (
                  <div key={sub.id} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                    {sub.name && <div className="font-semibold text-sm text-black mb-2">{sub.name}</div>}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2">
                      {sub.perms.map((p: any) => (
                        <FormControlLabel
                          key={p.id}
                          control={<Checkbox size="small" checked={selectedSet.has(p.id)} onChange={(e) => togglePermission(p, e.target.checked)} />}
                          label={<span className="text-sm text-black">{p.permissionName}</span>}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}