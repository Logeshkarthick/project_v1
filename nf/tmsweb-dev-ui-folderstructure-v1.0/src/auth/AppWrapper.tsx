"use client";

import { useSelector } from "react-redux";
import { usePathname } from "next/navigation";
import Sidebar from "@/shared/components/Sidebar/Sidebar";
import SidebarPermissionLoader from "@/shared/components/Sidebar/SidebarPermissionLoader";

export default function AppWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const userEmail = useSelector(
    (state: any) => state.auth.user?.email ?? null
  );

  const isAuthPage = pathname === "/" || pathname === "/unauthorized";

  if (isAuthPage) {
    return <>{children}</>;
  }

  return (
    <>
      {!!userEmail && (
        <SidebarPermissionLoader userEmail={userEmail} />
      )}
      <Sidebar>{children}</Sidebar>
    </>
  );
}