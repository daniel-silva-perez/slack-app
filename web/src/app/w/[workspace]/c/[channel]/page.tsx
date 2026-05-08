"use client";

import { useState, useCallback, useEffect } from "react";
import { useParams } from "next/navigation";
import { ChannelHeader } from "@/components/ChannelHeader";
import { MessageList } from "@/components/MessageList";
import { MessageInput } from "@/components/MessageInput";
import { ThreadPanel } from "@/components/ThreadPanel";
import { mockChannels, getMessagesByChannel, getUserById } from "@/lib/mock-data";
import type { MockMessage } from "@/lib/mock-data";
import { getSocket, type SocketMessage } from "@/lib/socket";

export default function ChannelPage() {
  const params = useParams();
  const channelId = params.channel as string;

  const channel = mockChannels.find((c) => c.id === channelId) || {
    id: channelId,
    name: "unknown",
    type: "public" as const,
    workspaceId: "",
    topic: "",
    description: "",
    memberCount: 0,
    createdBy: "",
  };

  const [messages, setMessages] = useState<MockMessage[]>(() =>
    getMessagesByChannel(channelId)
  );
  const [activeThread, setActiveThread] = useState<MockMessage | null>(null);

  useEffect(() => {
    setMessages(getMessagesByChannel(channelId));
  }, [channelId]);

  // Socket.IO real-time updates
  useEffect(() => {
    const socket = getSocket();

    const handleNewMessage = (data: SocketMessage) => {
      if (data.channelId === channelId) {
        setMessages((prev) => {
          const exists = prev.find((m) => m.id === data.id);
          if (exists) return prev;
          const newMessage: MockMessage = {
            ...data,
            createdAt: data.createdAt || new Date().toISOString(),
            updatedAt: data.createdAt || new Date().toISOString(),
            user: data.user || getUserById(data.userId),
            reactions: [],
          };
          return [...prev, newMessage];
        });
      }
    };

    const handleReaction = (data: { messageId: string; emoji: string; userId: string; action: string }) => {
      setMessages((prev) =>
        prev.map((msg) => {
          if (msg.id === data.messageId) {
            const reactions = msg.reactions || [];
            if (data.action === "add") {
              const existing = reactions.find((r) => r.emoji === data.emoji);
              if (existing) {
                return {
                  ...msg,
                  reactions: reactions.map((r) =>
                    r.emoji === data.emoji
                      ? { ...r, userIds: [...new Set([...r.userIds, data.userId])] }
                      : r
                  ),
                };
              }
              return {
                ...msg,
                reactions: [
                  ...reactions,
                  { id: `rx_${Date.now()}`, emoji: data.emoji, messageId: data.messageId, userId: data.userId, userIds: [data.userId] },
                ],
              };
            } else {
              return {
                ...msg,
                reactions: reactions
                  .map((r) =>
                    r.emoji === data.emoji
                      ? { ...r, userIds: r.userIds.filter((id) => id !== data.userId) }
                      : r
                  )
                  .filter((r) => r.userIds.length > 0),
              };
            }
          }
          return msg;
        })
      );
    };

    socket.emit("join:channel", channelId);
    socket.on("message:receive", handleNewMessage);
    socket.on("reaction:update", handleReaction);

    return () => {
      socket.emit("leave:channel", channelId);
      socket.off("message:receive", handleNewMessage);
      socket.off("reaction:update", handleReaction);
    };
  }, [channelId]);

  const handleSendMessage = useCallback(
    async (content: string) => {
      const socket = getSocket();
      const tempId = `temp_${Date.now()}`;

      // Optimistic update
      const newMessage: MockMessage = {
        id: tempId,
        content,
        channelId,
        userId: "u1", // current user
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        user: getUserById("u1"),
        reactions: [],
      };

      setMessages((prev) => [...prev, newMessage]);

      // Emit via socket
      socket.emit("message:send", {
        id: tempId,
        content,
        channelId,
      });
    },
    [channelId]
  );

  const handleOpenThread = useCallback((message: MockMessage) => {
    setActiveThread(message);
  }, []);

  const handleCloseThread = useCallback(() => {
    setActiveThread(null);
  }, []);

  const handleReply = useCallback(
    async (content: string) => {
      if (!activeThread) return;
      const socket = getSocket();

      socket.emit("message:send", {
        content,
        channelId,
        parentId: activeThread.id,
      });

      // Optimistic reply update
      const reply: MockMessage = {
        id: `temp_reply_${Date.now()}`,
        content,
        channelId,
        userId: "u1",
        parentId: activeThread.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        user: getUserById("u1"),
      };

      setMessages((prev) =>
        prev.map((msg) => {
          if (msg.id === activeThread.id) {
            return {
              ...msg,
              replies: [...(msg.replies || []), reply],
            };
          }
          return msg;
        })
      );

      setActiveThread((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          replies: [...(prev.replies || []), reply],
        };
      });
    },
    [activeThread, channelId]
  );

  return (
    <div className="flex h-full flex-col">
      <ChannelHeader channel={channel} messageCount={messages.length} />
      <div className="flex flex-1 overflow-hidden">
        <div className="flex flex-1 flex-col">
          <MessageList
            messages={messages}
            onOpenThread={handleOpenThread}
          />
          <MessageInput
            onSend={handleSendMessage}
            placeholder={`Message #${channel.name}`}
            channelId={channelId}
          />
        </div>
        {activeThread && (
          <ThreadPanel
            parentMessage={activeThread}
            onClose={handleCloseThread}
            onReply={handleReply}
          />
        )}
      </div>
    </div>
  );
}
