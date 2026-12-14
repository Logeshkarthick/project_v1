import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";
import { getSystemRolePermissionsForEmployeeByEmailService } from "@/shared/services/sidebar/systemRolePermissionService";
import type { RootState } from "@/redux/store";
import { buildGrantedPermissions } from "@/shared/utils/sidebar/buildGrantedPermissions";

type LoadStatus = "idle" | "loading" | "succeeded" | "failed";
const MAX_RETRIES = 3;

interface SidebarState {
  isOpen: boolean;
  grantedPermissions: string[];
  roles: Record<string, string>;
  status: LoadStatus;
  error: string | null;
  loadedForEmail: string | null;
  retryCount: number;
}

const initialState: SidebarState = {
  isOpen: true,
  grantedPermissions: [],
  roles: {},
  status: "idle",
  error: null,
  loadedForEmail: null,
  retryCount: 0,
};

export const fetchSidebarPermissions = createAsyncThunk<
  { granted: string[]; roles: Record<string, string>; email: string },
  string,
  { state: RootState; rejectValue: string }
>(
  "sidebar/fetchPermissions",
  async (email, thunkApi) => {
    try {
      const data =
        await getSystemRolePermissionsForEmployeeByEmailService.getPermissionsForEmployee(
          email,
        );

      const granted = buildGrantedPermissions(data);
      return {
        granted,
        roles: data?.roles || {},
        email,
      };
    } catch (err: any) {
      return thunkApi.rejectWithValue(
        err?.message || "Failed to fetch permissions",
      );
    }
  },
  {
    condition: (email, { getState }) => {
      const state = getState().sidebar;

      if (state.status === "loading") return false;

      if (state.loadedForEmail === email && state.status === "succeeded") {
        return false;
      }

      if (state.retryCount >= MAX_RETRIES) {
        console.warn(
          "[SidebarPermissions] Circuit breaker OPEN. Stopping retries.",
        );
        return false;
      }

      return true;
    },
  },
);

export const sidebarSlice = createSlice({
  name: "sidebar",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.isOpen = !state.isOpen;
    },
    setPermissions(
      state,
      action: PayloadAction<{ granted: string[]; email?: string }>,
    ) {
      state.grantedPermissions = action.payload.granted;
      state.loadedForEmail = action.payload.email ?? state.loadedForEmail;
      state.status = "succeeded";
      state.error = null;
    },
    clearPermissions(state) {
      state.grantedPermissions = [];
      state.roles = {};
      state.loadedForEmail = null;
      state.status = "idle";
      state.error = null;
      state.retryCount = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSidebarPermissions.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchSidebarPermissions.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.grantedPermissions = action.payload.granted;
        state.roles = action.payload.roles;
        state.loadedForEmail = action.payload.email;
        state.retryCount = 0
      })
      .addCase(fetchSidebarPermissions.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          (action.payload as string) || "Failed to fetch permissions";
        state.retryCount += 1;
      });
  },
});

export const { toggleSidebar, setPermissions, clearPermissions } =
  sidebarSlice.actions;
export default sidebarSlice.reducer;
