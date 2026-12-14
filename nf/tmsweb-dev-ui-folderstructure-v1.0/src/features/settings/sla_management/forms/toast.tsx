import { CircleCheck, CircleX, icons } from "lucide-react";
import toast from "react-hot-toast";
import { CircleAlert } from "lucide-react"

type ToastType = "success" | "error" | "info" | "warning";

const baseStyle = {
    borderRadius: "999px",
    padding: "12px 20px",
    fontSize: "14px",
    fontWeight: 500,
    minWidth: "280px",
};

const toastStyles: Record<ToastType, any> = {
    success: {
        style: {
            ...baseStyle,
            background: "#2e7d32",
            color: "#fff",
        },
        icon: <CircleCheck className="w-5 h-5" />,
    },

    error: {
        style: {
            ...baseStyle,
            background: "#d32f2f",
            color: "#fff",
        },
        icon: <CircleX className="w-5 h-5" />,
    },

    info: {
        style: {
            ...baseStyle,
            background: "#1976d2",
            color: "#fff",
        },
        icon: <CircleAlert className="w-5 h-5" />,
    },

    warning: {
        style: {
            ...baseStyle,
            background: "#ed6c02",
            color: "#fff",
        },
        icon: <CircleAlert className="w-5 h-5" />,
    },
};

export const showToast = (
    type: ToastType,
    message: string
) => {
    toast(message, {
        icon: toastStyles[type].icon,
        style: toastStyles[type].style,
        duration: 3000,
    });
}; 