"use client";

import { cn } from "@repo/ui/lib/utils";

interface PresenceIndicatorProps {
  status: "online" | "away" | "offline";
  className?: string;
  size?: "sm" | "md";
}

export function PresenceIndicator({ status, className, size = "sm" }: PresenceIndicatorProps) {
  const sizeClasses = size === "sm" ? "h-2.5 w-2.5 border-[1.5px]" : "h-3.5 w-3.5 border-2";

  const statusClasses = {
    online: "bg-green-500 border-white",
    away: "bg-yellow-500 border-white",
    offline: "bg-gray-400 border-white",
  };

  return (
    <span
      className={cn(
        "block rounded-full",
        sizeClasses,
        statusClasses[status],
        className
      )}
      title={status.charAt(0).toUpperCase() + status.slice(1)}
    />
  );
}
