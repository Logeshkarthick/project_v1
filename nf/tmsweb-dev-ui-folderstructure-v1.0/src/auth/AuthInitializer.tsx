"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setLoading } from "@/redux/Features/auth/authSlice";
import type { RootState } from "@/redux/store";

export default function AuthInitializer() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(
    (state: RootState) => state.auth.isAuthenticated,
  );

  useEffect(() => {
    dispatch(setLoading(false));
  }, [dispatch]);

  return null;
}
