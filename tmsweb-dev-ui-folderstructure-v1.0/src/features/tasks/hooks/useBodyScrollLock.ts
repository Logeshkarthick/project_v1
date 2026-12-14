"use client";
import { useEffect } from "react";

export function useBodyScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return;
    const style = document.body.style;
    const prevOverflow = style.overflow;
    const prevOverflowX = style.overflowX;
    const prevOverflowY = style.overflowY;

    style.overflow = "hidden";

    return () => {
      style.overflow = prevOverflow;
      style.overflowX = prevOverflowX;
      style.overflowY = prevOverflowY;
    };
  }, [locked]);
}
