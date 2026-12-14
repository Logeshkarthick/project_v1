"use client";

import { useSelector } from "react-redux";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useSelector(
    (state: any) => state.auth,
  );

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated && pathname !== "/" && pathname !== "/unauthorized") {
      router.replace("/unauthorized");
      return;
    }

    if (isAuthenticated && pathname === "/") {
      router.replace("/projects/my-projects");
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#FFEFE7] border-t-transparent" />
      </div>
    );
  }

  return <>{children}</>;
}
