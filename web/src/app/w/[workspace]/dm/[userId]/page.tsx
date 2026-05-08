"use client";

import { useState, useCallback, useEffect } from "react";
import { useParams } from "next/navigation";
import { MessageList } from "@/components/MessageList";
import { MessageInput } from "@/components/MessageInput";
import { getUserById, mockUsers, currentMockUser } from "@/lib/mock-data";
import type { MockMessage } from "@/lib/mock-data";
import { getSocket } from "@/lib/socket";
import { Avatar, AvatarFallback, AvatarImage } from "@repo/ui";
import { PresenceIndicator } from "@/components/PresenceIndicator";
import { Phone, Video, MoreVertical } from "lucide-react";

export default function DMPage() {
  const params = useParams();
  const userId = params.userId as string;

  const otherUser = getUserById(userId);
  const [messages, setMessages] = useState<MockMessage[]>([]);

  // Generate mock DM messages
  useEffect(() => {
    if (!otherUser) return;
    
    const dmMessages: MockMessage[] = [
      {
        id: `dm_${userId}_1`,
        content: `Hey ${otherUser.displayName}! How's it going?`,
        channelId: `dm_${userId}`,
        userId: currentMockUser.id,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        user: currentMockUser,
      },
      {
        id: `dm_${userId}_2`,
        content: "Hi Sarah! Going well, thanks for asking. Working on the new feature deployment.",
        channelId: `dm_${userId}`,
        userId: otherUser.id,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 23).toISOString(),
        user: otherUser,
      },
      {
        id: `dm_${userId}_3`,
        content: "Nice! Let me know if you need any help with the frontend integration.",
        channelId: `dm_${userId}`,
        userId: currentMockUser.id,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 22).toISOString(),
        user: currentMockUser,
      },
      {
        id: `dm_${userId}_4`,
        content: "Will do. The API endpoints look solid so far. Should be ready for testing by tomorrow.",
        channelId: `dm_${userId}`,
        userId: otherUser.id,
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
        user: otherUser,
        reactions: [
          { id: `rdm_${userId}_1`, emoji: "👍", messageId: `dm_${userId}_4`, userId: currentMockUser.id, userIds: [currentMockUser.id] },
        ],
      },
    ];
    
    setMessages(dmMessages);
  }, [userId, otherUser]);

  // Socket for real-time DM updates
  useEffect(() => {
    const socket = getSocket();
    const roomId = `dm_${currentMockUser.id}_${userId}`;

    const handleNewMessage = (data: MockMessage) => {
      if (data.channelId === roomId || data.channelId === `dm_${userId}`) {
        setMessages((prev) => {
          const exists = prev.find((m) => m.id === data.id);
          if (exists) return prev;
          return [...prev, { ...data, user: data.user || getUserById(data.userId) }];
        });
      }
    };

    socket.emit("join:channel", roomId);
    socket.on("message:receive", handleNewMessage);

    return () => {
      socket.emit("leave:channel", roomId);
      socket.off("message:receive", handleNewMessage);
    };
  }, [userId]);

  const handleSendMessage = useCallback(
    async (content: string) => {
      const socket = getSocket();
      const newMessage: MockMessage = {
        id: `temp_dm_${Date.now()}`,
        content,
        channelId: `dm_${userId}`,
        userId: currentMockUser.id,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        user: currentMockUser,
      };
      setMessages((prev) => [...prev, newMessage]);

      socket.emit("message:send", {
        content,
        channelId: `dm_${userId}`,
        receiverId: userId,
      });
    },
    [userId]
  );

  if (!otherUser) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-gray-500">User not found</p>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      {/* DM Header */}
      <header className="flex items-center justify-between border-b px-6 py-3">
        <div className="flex items-center gap-3">
          <div className="relative">
            <Avatar className="h-9 w-9">
              <AvatarImage src={otherUser.avatar} alt={otherUser.displayName} />
              <AvatarFallback>
                {(otherUser.displayName || otherUser.username)[0].toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <PresenceIndicator status={otherUser.status} className="absolute -bottom-0.5 -right-0.5" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900">{otherUser.displayName}</h2>
            <p className="text-xs text-gray-500">{otherUser.bio || `@${otherUser.username}`}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button className="rounded p-2 text-gray-500 hover:bg-gray-100">
            <Phone className="h-4 w-4" />
          </button>
          <button className="rounded p-2 text-gray-500 hover:bg-gray-100">
            <Video className="h-4 w-4" />
          </button>
          <button className="rounded p-2 text-gray-500 hover:bg-gray-100">
            <MoreVertical className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Message List */}
      <div className="flex-1 overflow-hidden">
        <MessageList messages={messages} onOpenThread={() => {}} />
      </div>

      {/* Input */}
      <MessageInput
        onSend={handleSendMessage}
        placeholder={`Message ${otherUser.displayName}`}
        channelId={`dm_${userId}`}
      />
    </div>
  );
}
