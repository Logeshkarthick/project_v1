"use client";

import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface TaskState {
  tasks: {
    taskCount: string;
    subtaskCount: string;
  };
}

const initialState: TaskState = {
  tasks: {
    taskCount: "",
    subtaskCount: "",
  },
};

export const taskSlice = createSlice({
  name: "task",
  initialState,
  reducers: {
    inserTaskCountAction: (
      state,
      action: PayloadAction<{ taskCount: string; subtaskCount: string }>
    ) => {
      state.tasks = action.payload;
    },
  },
});

export const { inserTaskCountAction } = taskSlice.actions;
export default taskSlice.reducer;
