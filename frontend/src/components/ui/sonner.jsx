"use client";

import { Toaster as Sonner } from "sonner";
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react";

const Toaster = (props) => {
  return (
    <Sonner
      position="top-right"           // ✅ fix position
      closeButton                    // ✅ fix close button
      richColors                     // ✅ better colors
      expand                         // ✅ better UX
      duration={3000}              // ✅ shorter duration
      icons={{
        success: <CircleCheckIcon className="size-4" />,
        info: <InfoIcon className="size-4" />,
        warning: <TriangleAlertIcon className="size-4" />,
       // error: <OctagonXIcon className="size-4" />,
        loading: <Loader2Icon className="size-4 animate-spin" />,
      }}
      style={{
        "--normal-bg": "var(--popover)",
        "--normal-text": "var(--popover-foreground)",
        "--normal-border": "var(--border)",
        "--border-radius": "var(--radius)",
      }}
      toastOptions={{
        classNames: {
          toast:
            "z-[9999] rounded-lg border shadow-lg bg-white text-black",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };