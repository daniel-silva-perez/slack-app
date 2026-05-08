"use client";

import { useEffect, useRef, useMemo } from "react";
import { format, isSameDay } from "date-fns";
import { MessageItem } from "./MessageItem";
import type { MockMessage } from "@/lib/mock-data";

interface MessageListProps {
  messages: MockMessage[];
  onOpenThread: (message: MockMessage) => void;
}

interface GroupedMessage {
  date: Date;
  dateLabel: string;
  messages: MockMessage[];
}

function groupMessagesByDate(messages: MockMessage[]): GroupedMessage[] {
  const groups: GroupedMessage[] = [];
  let currentGroup: GroupedMessage | null = null;

  for (const message of messages) {
    const date = new Date(message.createdAt);
    if (!currentGroup || !isSameDay(currentGroup.date, date)) {
      currentGroup = {
        date,
        dateLabel: format(date, "EEEE, MMMM d, yyyy"),
        messages: [],
      };
      groups.push(currentGroup);
    }
    currentGroup.messages.push(message);
  }

  return groups;
}

export function MessageList({ messages, onOpenThread }: MessageListProps) {
  const virtuosoRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Flatten grouped messages with date separators
  const flatItems = useMemo(() => {
    const grouped = groupMessagesByDate(messages);
    const items: Array<
      | { type: "date"; label: string }
      | { type: "message"; message: MockMessage; isGrouped: boolean }
    > = [];

    for (const group of grouped) {
      items.push({ type: "date", label: group.dateLabel });
      for (let i = 0; i < group.messages.length; i++) {
        const prevMessage = group.messages[i - 1];
        const currentMessage = group.messages[i];
        const isGrouped =
          i > 0 &&
          prevMessage &&
          prevMessage.userId === currentMessage.userId &&
          new Date(currentMessage.createdAt).getTime() -
            new Date(prevMessage.createdAt).getTime() <
            5 * 60 * 1000; // 5 minutes

        items.push({
          type: "message",
          message: currentMessage,
          isGrouped,
        });
      }
    }

    return items;
  }, [messages]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length]);

  return (
    <div ref={virtuosoRef} className="flex-1 overflow-y-auto">
      <div className="py-4">
        {flatItems.map((item, index) => {
          if (item.type === "date") {
            return (
              <div
                key={`date-${index}`}
                className="sticky top-0 z-10 my-4 flex items-center justify-center"
              >
                <div className="rounded-full bg-gray-100 px-4 py-1 text-xs font-medium text-gray-500 shadow-sm">
                  {item.label}
                </div>
              </div>
            );
          }

          return (
            <MessageItem
              key={item.message.id}
              message={item.message}
              isGrouped={item.isGrouped}
              onOpenThread={onOpenThread}
            />
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
