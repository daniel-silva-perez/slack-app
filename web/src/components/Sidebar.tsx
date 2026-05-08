"use client";

import { useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import {
  mockChannels,
  mockUsers,
  mockWorkspaces,
  currentMockUser,
} from "@/lib/mock-data";
import { PresenceIndicator } from "./PresenceIndicator";
import { Button, Avatar, AvatarFallback, AvatarImage, Separator } from "@repo/ui";
import {
  Hash,
  Lock,
  Plus,
  ChevronDown,
  MessageSquare,
  Settings,
  LogOut,
  Circle,
  Search,
} from "lucide-react";

interface SidebarProps {
  workspaceSlug: string;
}

export function Sidebar({ workspaceSlug }: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { logout } = useAuth();
  const [workspaceExpanded, setWorkspaceExpanded] = useState(true);
  const [channelsExpanded, setChannelsExpanded] = useState(true);
  const [dmsExpanded, setDmsExpanded] = useState(true);

  const workspace =
    mockWorkspaces.find((w) => w.slug === workspaceSlug) || mockWorkspaces[0];

  const workspaceChannels = mockChannels.filter(
    (c) => c.workspaceId === workspace.id
  );
  const publicChannels = workspaceChannels.filter((c) => c.type === "public");
  const privateChannels = workspaceChannels.filter(
    (c) => c.type === "private"
  );

  const isChannelActive = (channelId: string) =>
    pathname?.includes(`/c/${channelId}`);
  const isDMActive = (userId: string) => pathname?.includes(`/dm/${userId}`);

  return (
    <aside className="flex h-full w-[260px] min-w-[260px] flex-col bg-[#3A283A] text-[#ECDECC]">
      {/* Workspace Header */}
      <div className="group relative">
        <button
          onClick={() => setWorkspaceExpanded(!workspaceExpanded)}
          className="flex w-full items-center gap-2 px-4 py-3 hover:bg-[#2C1F2C] transition-colors"
        >
          <h2 className="flex-1 truncate text-left text-lg font-bold text-white">
            {workspace.name}
          </h2>
          <ChevronDown
            className={`h-4 w-4 text-[#ECDECC] transition-transform ${workspaceExpanded ? "rotate-0" : "-rotate-90"}`}
          />
        </button>

        {/* Workspace dropdown */}
        {workspaceExpanded && (
          <div className="border-t border-[#2C1F2C]">
            <button
              onClick={() => {}}
              className="flex w-full items-center gap-3 px-4 py-2 text-sm text-[#ECDECC] hover:bg-[#2C1F2C]"
            >
              <Search className="h-4 w-4" />
              Search
            </button>
            <Link
              href="#"
              className="flex w-full items-center gap-3 px-4 py-2 text-sm text-[#ECDECC] hover:bg-[#2C1F2C]"
            >
              <Settings className="h-4 w-4" />
              Preferences
            </Link>
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 px-4 py-2 text-sm text-[#ECDECC] hover:bg-[#2C1F2C]"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        )}
      </div>

      <Separator className="bg-[#2C1F2C]" />

      {/* User profile */}
      <div className="flex items-center gap-2 px-4 py-2">
        <div className="relative">
          <Avatar className="h-7 w-7">
            <AvatarImage src={currentMockUser.avatar} alt={currentMockUser.displayName} />
            <AvatarFallback className="bg-[#4A154B] text-[10px] text-white">
              {currentMockUser.displayName[0]}
            </AvatarFallback>
          </Avatar>
          <PresenceIndicator status="online" className="absolute -bottom-0.5 -right-0.5" />
        </div>
        <span className="text-sm font-medium">
          {currentMockUser.displayName}
        </span>
      </div>

      <Separator className="bg-[#2C1F2C]" />

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto py-2">
        {/* Public Channels */}
        <div className="mb-2">
          <button
            onClick={() => setChannelsExpanded(!channelsExpanded)}
            className="flex w-full items-center gap-1 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#ECDECC]/70 hover:text-[#ECDECC]"
          >
            <ChevronDown
              className={`h-3 w-3 transition-transform ${channelsExpanded ? "" : "-rotate-90"}`}
            />
            Channels
          </button>

          {channelsExpanded && (
            <div className="mt-0.5">
              {publicChannels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() =>
                    router.push(`/w/${workspaceSlug}/c/${channel.id}`)
                  }
                  className={`group flex w-full items-center gap-1.5 px-6 py-1 text-sm transition-colors ${
                    isChannelActive(channel.id)
                      ? "bg-[#1164A3] text-white"
                      : "text-[#ECDECC]/80 hover:bg-[#2C1F2C] hover:text-[#ECDECC]"
                  }`}
                >
                  <Hash className="h-3.5 w-3.5" />
                  <span className="truncate">{channel.name}</span>
                </button>
              ))}

              {privateChannels.map((channel) => (
                <button
                  key={channel.id}
                  onClick={() =>
                    router.push(`/w/${workspaceSlug}/c/${channel.id}`)
                  }
                  className={`group flex w-full items-center gap-1.5 px-6 py-1 text-sm transition-colors ${
                    isChannelActive(channel.id)
                      ? "bg-[#1164A3] text-white"
                      : "text-[#ECDECC]/80 hover:bg-[#2C1F2C] hover:text-[#ECDECC]"
                  }`}
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span className="truncate">{channel.name}</span>
                </button>
              ))}

              <button
                onClick={() => {}}
                className="flex w-full items-center gap-1.5 px-6 py-1 text-sm text-[#ECDECC]/60 hover:text-[#ECDECC]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Channel</span>
              </button>
            </div>
          )}
        </div>

        {/* Direct Messages */}
        <div className="mb-2">
          <button
            onClick={() => setDmsExpanded(!dmsExpanded)}
            className="flex w-full items-center gap-1 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[#ECDECC]/70 hover:text-[#ECDECC]"
          >
            <ChevronDown
              className={`h-3 w-3 transition-transform ${dmsExpanded ? "" : "-rotate-90"}`}
            />
            Direct Messages
          </button>

          {dmsExpanded && (
            <div className="mt-0.5">
              {mockUsers
                .filter((u) => u.id !== currentMockUser.id)
                .map((u) => (
                  <button
                    key={u.id}
                    onClick={() =>
                      router.push(`/w/${workspaceSlug}/dm/${u.id}`)
                    }
                    className={`group flex w-full items-center gap-2 px-6 py-1 text-sm transition-colors ${
                      isDMActive(u.id)
                        ? "bg-[#1164A3] text-white"
                        : "text-[#ECDECC]/80 hover:bg-[#2C1F2C] hover:text-[#ECDECC]"
                    }`}
                  >
                    <div className="relative">
                      <Avatar className="h-5 w-5">
                        <AvatarImage src={u.avatar} alt={u.displayName} />
                        <AvatarFallback className="bg-[#4A154B] text-[8px] text-white">
                          {u.displayName[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-0.5 -right-0.5">
                        <PresenceIndicator status={u.status} size="sm" />
                      </div>
                    </div>
                    <span className="truncate">
                      {u.displayName}
                      {u.id === currentMockUser.id && " (you)"}
                    </span>
                  </button>
                ))}

              <button
                onClick={() => {}}
                className="flex w-full items-center gap-1.5 px-6 py-1 text-sm text-[#ECDECC]/60 hover:text-[#ECDECC]"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Teammates</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
