"use client";

import { createSlice } from "@reduxjs/toolkit";

interface Datagrid {
  map: Record<string, unknown[]>;
  filterType: string;
}

const initialState: Datagrid = {
  map: {},
  filterType: "normal",
};

export const datagridSlice = createSlice({
  name: "datagrid",
  initialState,
  reducers: {
    insertDatagrid: (state, action) => {
      state.map = action.payload;
    },
    updateFilterType: (state, action) => {
      state.filterType = action.payload;
    },
  },
});

export const { insertDatagrid, updateFilterType } = datagridSlice.actions;
export default datagridSlice.reducer;
