"use client";

import { useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@repo/ui/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui";
import { PresenceIndicator } from "./PresenceIndicator";
import type { MockMessage, MockUser } from "@/lib/mock-data";
import { getUserById } from "@/lib/mock-data";
import { MessageSquare } from "lucide-react";

interface MessageItemProps {
  message: MockMessage;
  isGrouped?: boolean;
  onOpenThread?: (message: MockMessage) => void;
  onAddReaction?: (messageId: string, emoji: string) => void;
  onRemoveReaction?: (messageId: string, emoji: string) => void;
  showThreadButton?: boolean;
}

export function MessageItem({
  message,
  isGrouped = false,
  onOpenThread,
  onAddReaction,
  onRemoveReaction,
  showThreadButton = true,
}: MessageItemProps) {
  const [isHovered, setIsHovered] = useState(false);
  const user = message.user || getUserById(message.userId);
  const currentUserId = "u1"; // Current mock user

  const reactions = message.reactions || [];
  const replyCount = message.replies?.length || 0;

  const handleReactionClick = (emoji: string) => {
    const reaction = reactions.find((r) => r.emoji === emoji);
    if (reaction?.userIds?.includes(currentUserId)) {
      onRemoveReaction?.(message.id, emoji);
    } else {
      onAddReaction?.(message.id, emoji);
    }
  };

  const quickEmojis = ["👍", "❤️", "😂", "🎉", "🤔", "👀"];

  return (
    <div
      className={cn(
        "group relative px-6 py-1 hover:bg-gray-50",
        isGrouped && "py-0.5"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
      }}
    >
      <div className={cn("flex gap-3", isGrouped && "ml-11")}>
        {/* Avatar */}
        {!isGrouped && (
          <div className="relative shrink-0 self-start">
            <Avatar className="h-9 w-9">
              {user?.avatar ? (
                <AvatarImage src={user.avatar} alt={user?.displayName || "User"} />
              ) : null}
              <AvatarFallback className="bg-[#4A154B] text-xs text-white">
                {(user?.displayName || user?.username || "U")[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {user && "status" in user && (
              <PresenceIndicator
                status={(user as MockUser).status}
                className="absolute -bottom-0.5 -right-0.5"
              />
            )}
          </div>
        )}

        {/* Content */}
        <div className="min-w-0 flex-1">
          {!isGrouped && (
            <div className="flex items-baseline gap-2">
              <span className="font-semibold text-gray-900">
                {user?.displayName || user?.username || "Unknown"}
              </span>
              <span className="text-xs text-gray-400">
                {formatDistanceToNow(new Date(message.createdAt), {
                  addSuffix: true,
                })}
              </span>
            </div>
          )}

          <p className="whitespace-pre-wrap text-sm text-gray-800">
            {message.content}
          </p>

          {/* Reactions */}
          {reactions.length > 0 && (
            <div className="mt-1 flex flex-wrap gap-1">
              {reactions.map((reaction) => {
                const hasReacted = reaction.userIds?.includes(currentUserId);
                return (
                  <button
                    key={reaction.id}
                    onClick={() => handleReactionClick(reaction.emoji)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border px-1.5 py-0.5 text-xs transition-colors",
                      hasReacted
                        ? "border-blue-300 bg-blue-50 text-blue-700"
                        : "border-gray-200 bg-white hover:border-gray-300"
                    )}
                  >
                    <span>{reaction.emoji}</span>
                    <span className="text-gray-500">{reaction.userIds?.length || 1}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Thread reply info */}
          {showThreadButton && replyCount > 0 && (
            <button
              onClick={() => onOpenThread?.(message)}
              className="mt-1 flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs text-blue-600 hover:bg-blue-50"
            >
              <MessageSquare className="h-3 w-3" />
              {replyCount} {replyCount === 1 ? "reply" : "replies"}
            </button>
          )}
        </div>
      </div>

      {/* Hover actions */}
      {isHovered && (
        <div className="absolute right-6 top-0 flex items-center gap-0.5 rounded-md border bg-white shadow-sm">
          {quickEmojis.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handleReactionClick(emoji)}
              className="flex h-7 w-7 items-center justify-center rounded text-sm hover:bg-gray-100"
              title={`React with ${emoji}`}
            >
              {emoji}
            </button>
          ))}
          {showThreadButton && (
            <button
              onClick={() => onOpenThread?.(message)}
              className="flex h-7 items-center gap-1 px-2 text-xs text-gray-600 hover:bg-gray-100"
              title="Reply in thread"
            >
              <MessageSquare className="h-3 w-3" />
              Reply
            </button>
          )}
        </div>
      )}
    </div>
  );
}
