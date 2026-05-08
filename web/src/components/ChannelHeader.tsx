"use client";

import { useState } from "react";
import { cn } from "@repo/ui/lib/utils";
import { SearchModal } from "./SearchModal";
import {
  Hash,
  Lock,
  Users,
  Search,
  ChevronDown,
} from "lucide-react";
import type { MockChannel } from "@/lib/mock-data";

interface ChannelHeaderProps {
  channel: MockChannel;
  messageCount?: number;
}

export function ChannelHeader({ channel, messageCount }: ChannelHeaderProps) {
  const [showSearch, setShowSearch] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  return (
    <>
      <header className="flex items-center justify-between border-b px-6 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center gap-2 hover:bg-gray-100 rounded-md px-1 -ml-1 transition-colors"
          >
            {channel.type === "private" ? (
              <Lock className="h-4 w-4 shrink-0 text-gray-500" />
            ) : (
              <Hash className="h-4 w-4 shrink-0 text-gray-500" />
            )}
            <h2 className="text-lg font-bold text-gray-900 truncate">
              {channel.name}
            </h2>
            <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          {/* Member count */}
          <button className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-gray-600 hover:bg-gray-100 transition-colors">
            <Users className="h-4 w-4" />
            <span>{channel.memberCount}</span>
          </button>

          {/* Search */}
          <button
            onClick={() => setShowSearch(true)}
            className="flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <Search className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Channel topic */}
      {(channel.topic || channel.description) && (
        <div className="border-b px-6 py-2">
          <p className="text-sm text-gray-500 truncate">
            {channel.topic || channel.description}
          </p>
        </div>
      )}

      {/* Search Modal */}
      {showSearch && (
        <SearchModal
          workspaceSlug="default"
          onClose={() => setShowSearch(false)}
        />
      )}
    </>
  );
}
