"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  children: React.ReactNode;
  className?: string;
}

export function Sidebar({ children, className }: SidebarProps) {
  return (
    <div className={cn("flex h-full w-64 flex-col border-r bg-sidebar", className)}>
      {children}
    </div>
  );
}

export function SidebarHeader({ children, className }: SidebarProps) {
  return (
    <div className={cn("flex h-14 items-center border-b px-4", className)}>
      {children}
    </div>
  );
}

export function SidebarContent({ children, className }: SidebarProps) {
  return (
    <div className={cn("flex-1 overflow-auto py-2", className)}>
      {children}
    </div>
  );
}

export function SidebarFooter({ children, className }: SidebarProps) {
  return (
    <div className={cn("border-t p-4", className)}>
      {children}
    </div>
  );
}

export function SidebarGroup({ children, className }: SidebarProps) {
  return (
    <div className={cn("px-3 py-2", className)}>
      {children}
    </div>
  );
}

export function SidebarGroupLabel({ children, className }: SidebarProps) {
  return (
    <h3 className={cn("mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/60", className)}>
      {children}
    </h3>
  );
}

export function SidebarMenu({ children, className }: SidebarProps) {
  return (
    <nav className={cn("space-y-1", className)}>
      {children}
    </nav>
  );
}

interface SidebarMenuItemProps {
  children: React.ReactNode;
  active?: boolean;
  className?: string;
}

export function SidebarMenuItem({ children, active, className }: SidebarMenuItemProps) {
  return (
    <div
      className={cn(
        "flex cursor-pointer items-center rounded-md px-2 py-1.5 text-sm transition-colors",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-sidebar-accent-foreground",
        className
      )}
    >
      {children}
    </div>
  );
}
