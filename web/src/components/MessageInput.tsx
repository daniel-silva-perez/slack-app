"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import { getSocket } from "@/lib/socket";
import { mockUsers, currentMockUser } from "@/lib/mock-data";
import { EmojiPicker } from "./EmojiPicker";
import { Smile, Send, Paperclip } from "lucide-react";

interface MessageInputProps {
  onSend: (content: string) => void;
  placeholder?: string;
  channelId: string;
  parentId?: string;
}

export function MessageInput({
  onSend,
  placeholder = "Message...",
  channelId,
  parentId,
}: MessageInputProps) {
  const [content, setContent] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMentions, setShowMentions] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const [mentionIndex, setMentionIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const emojiTriggerRef = useRef<HTMLButtonElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  }, [content]);

  // Typing indicator
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout>>();

  const emitTyping = useCallback(() => {
    const socket = getSocket();
    socket.emit("message:typing", { channelId, isTyping: true });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("message:typing", { channelId, isTyping: false });
    }, 3000);
  }, [channelId]);

  // @mention filtering
  const filteredUsers = mockUsers
    .filter(
      (u) =>
        u.id !== currentMockUser.id &&
        (u.displayName.toLowerCase().includes(mentionQuery.toLowerCase()) ||
          u.username.toLowerCase().includes(mentionQuery.toLowerCase()))
    )
    .slice(0, 5);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Mention navigation
    if (showMentions && filteredUsers.length > 0) {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setMentionIndex((prev) => (prev + 1) % filteredUsers.length);
        return;
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setMentionIndex(
          (prev) => (prev - 1 + filteredUsers.length) % filteredUsers.length
        );
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        insertMention(filteredUsers[mentionIndex]);
        return;
      }
      if (e.key === "Escape") {
        setShowMentions(false);
        return;
      }
    }

    // Send on Enter
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (content.trim()) {
        handleSend();
      }
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setContent(value);

    // Check for @mention
    const lastAtIndex = value.lastIndexOf("@");
    if (lastAtIndex >= 0) {
      const afterAt = value.slice(lastAtIndex + 1);
      const hasSpace = afterAt.includes(" ");
      if (!hasSpace && afterAt.length >= 0) {
        setMentionQuery(afterAt);
        setShowMentions(true);
        setMentionIndex(0);
      } else {
        setShowMentions(false);
      }
    } else {
      setShowMentions(false);
    }

    emitTyping();
  };

  const insertMention = (user: (typeof mockUsers)[0]) => {
    const lastAtIndex = content.lastIndexOf("@");
    const before = content.slice(0, lastAtIndex);
    const after = content.slice(lastAtIndex + 1 + mentionQuery.length);
    setContent(`${before}@${user.username} ${after}`);
    setShowMentions(false);
    textareaRef.current?.focus();
  };

  const handleSend = () => {
    const trimmed = content.trim();
    if (!trimmed) return;

    onSend(trimmed);
    setContent("");

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    // Clear typing indicator
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    getSocket().emit("message:typing", { channelId, isTyping: false });
  };

  const handleEmojiSelect = (emoji: string) => {
    setContent((prev) => prev + emoji);
    setShowEmojiPicker(false);
    textareaRef.current?.focus();
  };

  return (
    <div className="relative border-t bg-white px-4 py-3">
      {/* @mention autocomplete */}
      {showMentions && filteredUsers.length > 0 && (
        <div className="absolute bottom-full left-4 z-50 mb-2 w-64 overflow-hidden rounded-lg border bg-white shadow-xl">
          <div className="px-3 py-1.5 text-xs font-medium text-gray-500">
            People
          </div>
          {filteredUsers.map((user, index) => (
            <button
              key={user.id}
              onClick={() => insertMention(user)}
              className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors ${
                index === mentionIndex ? "bg-blue-50" : "hover:bg-gray-50"
              }`}
            >
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.displayName}
                  className="h-6 w-6 rounded-full"
                />
              ) : (
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#4A154B] text-xs text-white">
                  {user.displayName[0]}
                </div>
              )}
              <div>
                <div className="font-medium">{user.displayName}</div>
                <div className="text-xs text-gray-500">@{user.username}</div>
              </div>
            </button>
          ))}
        </div>
      )}

      <div className="flex items-end gap-2">
        {/* File upload button */}
        <button
          type="button"
          className="mb-2 rounded p-1.5 text-gray-500 hover:bg-gray-100"
          title="Attach file"
        >
          <Paperclip className="h-5 w-5" />
        </button>

        {/* Text area */}
        <div className="relative flex-1">
          <textarea
            ref={textareaRef}
            value={content}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            rows={1}
            className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2 pr-20 text-sm outline-none transition-colors focus:border-[#4A154B] focus:ring-1 focus:ring-[#4A154B]"
            style={{ maxHeight: "200px", minHeight: "40px" }}
          />

          {/* Emoji picker */}
          <div className="absolute bottom-1.5 right-2">
            <button
              ref={emojiTriggerRef}
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className="rounded p-1 text-gray-500 hover:bg-gray-100"
              title="Add emoji"
            >
              <Smile className="h-5 w-5" />
            </button>
            {showEmojiPicker && (
              <EmojiPicker
                onSelect={handleEmojiSelect}
                onClose={() => setShowEmojiPicker(false)}
                triggerRef={emojiTriggerRef}
              />
            )}
          </div>
        </div>

        {/* Send button */}
        <button
          type="button"
          onClick={handleSend}
          disabled={!content.trim()}
          className="mb-2 rounded-full bg-[#4A154B] p-2 text-white transition-colors hover:bg-[#3a1039] disabled:opacity-50 disabled:hover:bg-[#4A154B]"
          title="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </div>

      {/* Typing hint */}
      <p className="mt-1 text-center text-[10px] text-gray-400">
        Press Enter to send, Shift+Enter for new line
      </p>
    </div>
  );
}
