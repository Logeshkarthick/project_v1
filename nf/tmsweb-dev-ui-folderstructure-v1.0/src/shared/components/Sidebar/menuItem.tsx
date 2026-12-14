"use client";
import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { ChevronRight, ChevronDown } from "lucide-react";
import { authService } from "@/shared/services/auth/authService";
import toast from "react-hot-toast";
import { showToast } from "@/shared/Toast/toast";
import { persistor, store } from "@/redux/store";

const MenuItem = ({ item, isOpen, level = 0, onFlyoutOpen }: any) => {
  const pathname = usePathname();
  const Icon = item.icon;
  const hasChildren = item.children?.length > 0;
  const isActiveSelf = item.path && pathname === item.path;

  const isChildActive = (children: any[]): boolean =>
    children?.some((child) => {
      if (child.path && pathname === child.path) return true;
      if (child.children) return isChildActive(child.children);
      return false;
    });

  const isDescendantActive = hasChildren && isChildActive(item.children);

  const [open, setOpen] = useState(isDescendantActive);

  useEffect(() => {
    if (isDescendantActive) setOpen(true);
  }, [isDescendantActive]);

  useEffect(() => {
    if (level !== 1) return;

    const handler = (e: any) => {
      if (e.detail !== item.label) {
        setOpen(false);
      }
    };

    window.addEventListener("CLOSE_PRIMARY_CHILDREN", handler);
    return () => window.removeEventListener("CLOSE_PRIMARY_CHILDREN", handler);
  }, [level, item.label]);

  const isBlue =
    (level === 0 && isDescendantActive) || (!hasChildren && isActiveSelf);

  const paddingStyle = isOpen ? { paddingLeft: `${level * 16 + 12}px` } : {};

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();

    if (!isOpen) {
      onFlyoutOpen?.(item);
      return;
    }

    if (level === 1 && !open) {
      window.dispatchEvent(
        new CustomEvent("CLOSE_PRIMARY_CHILDREN", {
          detail: item.label,
        }),
      );
    }

    setOpen((prev) => !prev);
  };

  const handleLogoutClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    try {
      localStorage.clear();
      sessionStorage.clear();
      store.dispatch({ type: "LOGOUT" });
      persistor.purge();
      await authService.logout();

      showToast("success", "Logout successful");
      window.location.href = "/";
    } catch (error: any) {
      toast.error(error?.message || "Logout failed");
    }
  };

  const innerClasses = `
  group flex ${
    isOpen
      ? "items-center gap-3 px-3 py-2"
      : "flex-col items-center justify-center px-2 py-2"
  }
  w-full rounded-xl cursor-pointer transition-colors
  ${
    isBlue
      ? "bg-gradient-to-r from-[#2D71A2] to-[#9193DE] text-white"
      : "text-black hover:bg-gray-100"
  }
`;

  return (
    <div className="relative mb-2">
      <div className="mx-2 my-1">
        {item.path && !hasChildren ? (
          item.action === "logout" ? (
            <div
              onClick={handleLogoutClick}
              className={innerClasses}
              style={paddingStyle}
            >
              {Icon && <Icon className="w-4 h-4" fontSize="small" />}
              {isOpen && <span className="text-sm">{item.label}</span>}
            </div>
          ) : (
            <Link
              href={item.path}
              className={innerClasses}
              style={paddingStyle}
            >
              {Icon && <Icon className="w-4 h-4" fontSize="small" />}
              {isOpen && <span className="text-sm">{item.label}</span>}
            </Link>
          )
        ) : (
          <div
            onClick={handleToggle}
            className={innerClasses}
            style={paddingStyle}
          >
            {Icon && <Icon className="w-4 h-4" fontSize="small" />}
            {isOpen && <span className="text-sm">{item.label}</span>}
            {isOpen && hasChildren && (
              <span className="ml-auto">
                {open ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </span>
            )}
          </div>
        )}
      </div>

      {isOpen &&
        hasChildren &&
        open &&
        item.children.map((child: any) => (
          <MenuItem
            key={child.label}
            item={child}
            isOpen={isOpen}
            level={level + 1}
            onFlyoutOpen={onFlyoutOpen}
          />
        ))}
    </div>
  );
};

export default MenuItem;
