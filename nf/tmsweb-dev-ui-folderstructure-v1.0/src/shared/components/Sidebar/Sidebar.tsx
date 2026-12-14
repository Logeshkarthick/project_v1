"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { MENU_CONFIG } from "./menuConfig";
import { useRouter } from "next/navigation";
import MenuItem from "./menuItem";
import Tooltip from "@mui/material/Tooltip";
import { RootState } from "@/redux/store";
import { useSelector } from "react-redux";
import SidebarSkeleton from "./SidebarSkeleton";
import { approverService } from "@/features/my-entries/services/ApproverService";
import Image from 'next/image';

interface SidebarProps {
  children?: React.ReactNode;
}

const normalizeRole = (r: any) => String(r || "").trim().toUpperCase();

const Sidebar = ({ children }: SidebarProps) => {
  const router = useRouter();
  const { grantedPermissions, status } = useSelector(
    (state: RootState) => state.sidebar
  );
  
  const rolesObj = useSelector(
  (state: RootState) => state.sidebar.roles
);
  
  const roles = useMemo(() => {
  const raw = rolesObj;

  const arr: any[] = Array.isArray(raw)
    ? raw
    : raw && typeof raw === "object"
    ? Object.values(raw)
    : raw
    ? [raw]
    : [];

  const extracted = arr.flatMap((v: any) => {
    if (!v) return [];

    if (typeof v === "string") return [normalizeRole(v)];

    if (typeof v === "object") {
      const candidate =
        v.role ?? v.roleName ?? v.name ?? v.code ?? v.type ?? v.value;

      if (typeof candidate === "string") return [normalizeRole(candidate)];

      return Object.values(v)
        .filter((x) => typeof x === "string")
        .map(normalizeRole);
    }

    return [normalizeRole(v)];
  });

  return Array.from(new Set(extracted.filter(Boolean)));
}, [rolesObj]);

  const permissionSet = useMemo(
    () => new Set(grantedPermissions),
    [grantedPermissions]
  );

  const isAdmin = roles.some((r) => normalizeRole(r) === "ADMIN");

  const rolesReady = roles.length > 0;

  console.log("rolesObj:", rolesObj);
console.log("roles:", roles);
console.log("isAdmin:", isAdmin, "rolesReady:", rolesReady);

const hasAnyPermissionWithPrefix = (prefix: string) => {
  for (const perm of permissionSet) {
    if (perm.startsWith(prefix)) return true;
  }
  return false;
};

const filterMenu = (items: any[]): any[] => {
  return (items || []).reduce((acc: any[], item: any) => {
    const children = item.children ? filterMenu(item.children) : [];
    const hasVisibleChildren = children.length > 0;
 
    const permOk = item.requiredPermission
  ? permissionSet.has(item.requiredPermission) ||
    hasAnyPermissionWithPrefix(
      item.requiredPermission.split(" - ")[0] + " -"
    )
  : false;
      
    const isSystemRoleMenu = item.label === "System Role";

    
const visible =
  (isSystemRoleMenu &&
    (permOk || (rolesReady && isAdmin))) ||

  (item.adminOnly && rolesReady && isAdmin) ||

  (!item.adminOnly &&
    (item.alwaysVisible || permOk || hasVisibleChildren));


    if (!visible) return acc;
 
    acc.push({
      ...item,
      children,
    });
 
    return acc;
  }, []);
};
 

  const menus = useMemo(() => {
  return filterMenu(MENU_CONFIG);
}, [permissionSet, isAdmin, rolesReady]);

  /* ---------------- ✅ TIMESHEET REDIRECT ---------------- */
const handleTimesheetApiCheck = async () => {
  try {
    const encryptedEmployeeId =
      sessionStorage.getItem("employeeId");
    if (!encryptedEmployeeId) {
      return;
    }
    const response =
      await approverService.getApproverStatus(
        encryptedEmployeeId
      );
    if (response.approver) {
      router.push("/approver/approver-toggle");
    } else {
      router.push("/timesheet");
    }
  } catch (error) {
  }
};


  /* ---------------- CLICK CAPTURE ---------------- */

  const handleMenuClickCapture = async (e: React.MouseEvent) => {
  const anchor = (e.target as HTMLElement).closest(
    "a"
  ) as HTMLAnchorElement | null;
  if (!anchor) return;
  if (anchor.href.includes("approver/approver-toggle")) {
    e.preventDefault();
    e.stopPropagation();
    await handleTimesheetApiCheck();
  }
};


  const [isOpen, setIsOpen] = useState(false);
  const [flyoutMenu, setFlyoutMenu] = useState<any>(null);
  const sidebarWrapperRef = useRef<HTMLDivElement>(null);

  const sidebarOpen = isOpen;
  
  const sidebarWidth = sidebarOpen ? 256 : 80;

  const closeFlyoutIfLeafClicked = (e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest("a[href]")) setFlyoutMenu(null);
  };

  const handleFlyoutToggle = (item: any) => {
    const hasChildren = !!item.children?.length;
    setFlyoutMenu((prev: any) => {
      if (!hasChildren) return null;
      if (prev?.label === item.label) return null;
      return item;
    });
  };

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        flyoutMenu &&
        sidebarWrapperRef.current &&
        !sidebarWrapperRef.current.contains(event.target as Node)
      ) {
        setFlyoutMenu(null);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () =>
      document.removeEventListener("mousedown", handleOutsideClick);
  }, [flyoutMenu]);

  useEffect(() => {
    setFlyoutMenu(null);
  }, [sidebarOpen]);

  const homeMenu = menus.find((m: any) => m.label === "Home");

  const notificationMenu = menus.find(
    (m: any) => m.label === "Notification"
  );
  const profileMenu = menus.find((m: any) => m.label === "Profile");

  const iconMenus = menus.filter(
    (m: any) =>
      !["Home", "Notification", "Profile"].includes(m.label)
  );

return (
    <div
      className="
        h-screen
        rounded-tl-4xl rounded-bl-4xl
        overflow-hidden
        relative
      "
      style={{
        background: "var(--sidebar-bg)"
      }}
    >
  
      <div
        className="fixed top-0 left-0 h-screen z-0 pointer-events-none"
        style={{
          width: sidebarWidth + 32,
          background: "var(--sidebar-bg)",
        }}
      />

      <div className="flex h-full relative z-10"
       onClickCapture={handleMenuClickCapture}
      >
        
        <div ref={sidebarWrapperRef}>
          <aside
            className={`fixed left-0 top-0 h-screen z-50 transition-[width] duration-300 ease-in-out
            ${sidebarOpen ? "w-64" : "w-20"} overflow-hidden flex flex-col`}
            style={{ background: "var(--sidebar-bg)" }}
          >
            <div className="h-16 flex items-center px-2 justify-between">
              {sidebarOpen ? (
                <Image
                  src="/assets/sidebar/relevantz-icon.png"
                  className="w-[120px] object-contain"
                  width={120}
                  height={48}
                  alt="Logo"
                />
              ) : (
                <Image
                  src="/assets/sidebar/z-icon.png"
                  className="w-[28px] object-contain"
                  width={28}
                  height={28}
                  alt="Logo"
                />
              )}

              <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-full hover:bg-gray-200 transition mr-1"
              >
                {sidebarOpen ? (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-gray-700"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M15 19l-7-7 7-7"
                    />
                  </svg>
                ) : (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-6 w-6 text-gray-700"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                )}
              </button>
            </div>

            <nav
              className="mt-4 flex-1 overflow-y-auto scrollbar-hidden"
              onClickCapture={closeFlyoutIfLeafClicked}
            >
              {homeMenu && (
                <Tooltip title="Home" placement="right">
                  <div>
                    <MenuItem
                      item={homeMenu}
                      isOpen={sidebarOpen}
                      onFlyoutOpen={handleFlyoutToggle}
                    />
                  </div>
                </Tooltip>
              )}

              {status === "loading" ? (
                <SidebarSkeleton expanded={sidebarOpen} />
              ) : (
                iconMenus.map((item: any) => (
                  <Tooltip key={item.label} title={item.label} placement="right">
                    <div>
                      <MenuItem
                        item={item}
                        isOpen={sidebarOpen}
                        onFlyoutOpen={handleFlyoutToggle}
                      />
                    </div>
                  </Tooltip>
                ))
              )}

              {notificationMenu && (
                <Tooltip title="Notification" placement="right">
                  <div>
                    <MenuItem
                      item={notificationMenu}
                      isOpen={sidebarOpen}
                      onFlyoutOpen={handleFlyoutToggle}
                    />
                  </div>
                </Tooltip>
              )}

              {profileMenu && (
                <Tooltip title="Profile" placement="right">
                  <div>
                    <MenuItem
                      item={profileMenu}
                      isOpen={sidebarOpen}
                      onFlyoutOpen={handleFlyoutToggle}
                    />
                  </div>
                </Tooltip>
              )}
            </nav>
          </aside>

          {!sidebarOpen && flyoutMenu && (
            <>
              <div
                className="fixed top-0 left-[72px] h-screen w-4 z-[55] pointer-events-none"
                style={{ background: "var(--sidebar-bg)" }}
              />

              <aside
                className="fixed top-0 left-20 h-screen w-64 z-40
                 shadow-xl"
                 style={{ background: "var(--sidebar-bg)" }}
              >
                <div className="h-16 flex items-center gap-3 px-4">
                  {flyoutMenu.icon && (
                    <flyoutMenu.icon className="w-5 h-5 text-gray-700" />
                  )}
                  <span className="font-semibold text-gray-800">
                    {flyoutMenu.label}
                  </span>
                </div>

                <div className="p-2 space-y-1">
                  {flyoutMenu.children?.map((child: any) => (
                    <MenuItem
                      key={child.label}
                      item={child}
                      isOpen={true}
                      level={1}
                      onFlyoutOpen={setFlyoutMenu}
                    />
                  ))}
                </div>
              </aside>
            </>
          )}
        </div>

        {/* MAIN */}
        <main
          className={`flex-1 transition-[margin] duration-300 ease-in-out
          ${sidebarOpen ? "ml-64" : "ml-20"}
          h-screen overflow-y-auto bg-gray-50
          rounded-tl-4xl rounded-bl-4xl bg-clip-padding outline outline-[0.5px] outline-transparent
          shadow-[0_4px_20px_rgba(0,0,0,0.06)]
          relative z-30`}
        >
          <div className="p-6">{children}</div>
        </main>
      </div>
    </div>
  );
};

export default Sidebar;