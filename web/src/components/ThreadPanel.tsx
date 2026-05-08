"use client";

import { useRef } from "react";
import { formatDistanceToNow } from "date-fns";
import { cn } from "@repo/ui/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui";
import { MessageInput } from "./MessageInput";
import type { MockMessage } from "@/lib/mock-data";
import { getUserById } from "@/lib/mock-data";
import { X, MessageSquare } from "lucide-react";

interface ThreadPanelProps {
  parentMessage: MockMessage;
  onClose: () => void;
  onReply: (content: string) => void;
}

export function ThreadPanel({
  parentMessage,
  onClose,
  onReply,
}: ThreadPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const parentUser = parentMessage.user || getUserById(parentMessage.userId);
  const replies = parentMessage.replies || [];

  return (
    <div className="flex w-[400px] min-w-[400px] flex-col border-l bg-white">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4 text-gray-500" />
          <h3 className="font-semibold text-gray-900">Thread</h3>
        </div>
        <button
          onClick={onClose}
          className="rounded p-1 text-gray-500 hover:bg-gray-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Thread content */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        {/* Parent message */}
        <div className="border-b px-4 py-4">
          <div className="flex gap-3">
            <Avatar className="h-9 w-9 shrink-0">
              {parentUser?.avatar ? (
                <AvatarImage
                  src={parentUser.avatar}
                  alt={parentUser?.displayName || "User"}
                />
              ) : null}
              <AvatarFallback className="bg-[#4A154B] text-xs text-white">
                {(parentUser?.displayName || "U")[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline gap-2">
                <span className="font-semibold text-gray-900">
                  {parentUser?.displayName || parentUser?.username || "Unknown"}
                </span>
                <span className="text-xs text-gray-400">
                  {formatDistanceToNow(new Date(parentMessage.createdAt), {
                    addSuffix: true,
                  })}
                </span>
              </div>
              <p className="mt-0.5 whitespace-pre-wrap text-sm text-gray-800">
                {parentMessage.content}
              </p>

              {/* Parent reactions */}
              {parentMessage.reactions && parentMessage.reactions.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {parentMessage.reactions.map((reaction) => (
                    <span
                      key={reaction.id}
                      className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-1.5 py-0.5 text-xs"
                    >
                      <span>{reaction.emoji}</span>
                      <span className="text-gray-500">
                        {reaction.userIds?.length || 1}
                      </span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Reply count */}
        {replies.length > 0 && (
          <div className="px-4 py-2">
            <p className="text-xs font-medium text-gray-500">
              {replies.length} {replies.length === 1 ? "reply" : "replies"}
            </p>
          </div>
        )}

        {/* Replies */}
        <div className="space-y-1 py-2">
          {replies.map((reply, index) => {
            const replyUser = reply.user || getUserById(reply.userId);
            const isGrouped =
              index > 0 &&
              replies[index - 1].userId === reply.userId &&
              new Date(reply.createdAt).getTime() -
                new Date(replies[index - 1].createdAt).getTime() <
                5 * 60 * 1000;

            return (
              <div
                key={reply.id}
                className={cn(
                  "px-4 py-1 hover:bg-gray-50",
                  isGrouped && "py-0.5"
                )}
              >
                <div className={cn("flex gap-3", isGrouped && "ml-11")}>
                  {!isGrouped && (
                    <Avatar className="h-8 w-8 shrink-0 self-start">
                      {replyUser?.avatar ? (
                        <AvatarImage
                          src={replyUser.avatar}
                          alt={replyUser?.displayName || "User"}
                        />
                      ) : null}
                      <AvatarFallback className="bg-[#4A154B] text-[10px] text-white">
                        {(replyUser?.displayName || "U")[0].toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div className="min-w-0 flex-1">
                    {!isGrouped && (
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold text-gray-900">
                          {replyUser?.displayName ||
                            replyUser?.username ||
                            "Unknown"}
                        </span>
                        <span className="text-xs text-gray-400">
                          {formatDistanceToNow(new Date(reply.createdAt), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                    )}
                    <p className="whitespace-pre-wrap text-sm text-gray-800">
                      {reply.content}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Reply input */}
      <div className="border-t">
        <MessageInput
          onSend={onReply}
          placeholder="Reply in thread..."
          channelId={parentMessage.channelId}
          parentId={parentMessage.id}
        />
      </div>
    </div>
  );
}
