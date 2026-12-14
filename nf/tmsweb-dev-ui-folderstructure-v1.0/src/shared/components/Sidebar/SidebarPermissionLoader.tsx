"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { fetchSidebarPermissions } from "@/redux/Features/sidebar/sidebarSlice";

export default function SidebarPermissionLoader({ userEmail }: { userEmail: string }) {
  const dispatch = useDispatch<AppDispatch>();

  const {
    loadedForEmail = null,
    status = "idle",
  } = useSelector((s: RootState) => s.sidebar || {});

  useEffect(() => {
  if (!userEmail) return;

  if (loadedForEmail === userEmail && status === "succeeded") return;

  if (status === "loading") return;

  dispatch(fetchSidebarPermissions(userEmail));
}, [userEmail, loadedForEmail, status, dispatch]);

  return null;
}