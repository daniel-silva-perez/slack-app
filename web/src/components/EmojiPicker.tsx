"use client";

import { useState, useRef, useEffect } from "react";
import { cn } from "@repo/ui/lib/utils";

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
  triggerRef: React.RefObject<HTMLElement | null>;
}

const COMMON_EMOJIS = [
  // Smileys
  "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "😊", "😇",
  "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚",
  "😋", "😛", "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🥸",
  "🤩", "🥳", "😏", "😒", "😞", "😔", "😟", "😕", "🙁", "☹️",
  // Reactions
  "👍", "👎", "👏", "🙌", "🤝", "🤞", "✌️", "🤟", "🤘", "👌",
  "🤌", "🤏", "👈", "👉", "👆", "👇", "☝️", "✋", "🤚", "🖐️",
  "🖖", "👋", "🤙", "💪", "🙏", "🤝", "👐", "🤲",
  // Hearts
  "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍", "🤎", "❣️",
  "💕", "💞", "💓", "💗", "💖", "💘", "💝",
  // Faces
  "😡", "😠", "🤬", "😤", "😮", "😱", "😨", "😰", "😥", "😓",
  "🤗", "🤔", "🤭", "🤫", "🤥", "😶", "😐", "😑", "😬", "🙄",
  // Objects
  "🔥", "💯", "✨", "⭐", "🌟", "💡", "🎉", "🎊", "🎈", "🎁",
  "💻", "⌨️", "🖥️", "📱", "💾", "💿", "📀", "📼", "📷", "📸",
  // Food
  "☕", "🍵", "🥤", "🍺", "🍻", "🥂", "🍷", "🍕", "🍔", "🍟",
  "🌮", "🌯", "🥗", "🍿", "🍩", "🍪", "🎂", "🍰", "🧁", "🍫",
  // Nature
  "🌞", "🌝", "🌛", "🌜", "🌚", "🌍", "🌎", "🌏", "🌑", "🌒",
  "🌓", "🌔", "🌕", "🌖", "🌗", "🌘", "🌙", "☀️", "⭐", "🌟",
  // Symbols
  "✅", "❌", "⭕", "🚫", "💢", "♨️", "🚷", "🚯", "🚳", "🚱",
  "🔞", "📛", "🚸", "❗", "❕", "❓", "❔", "‼️", "⁉️", "🔅",
];

export function EmojiPicker({ onSelect, onClose, triggerRef }: EmojiPickerProps) {
  const [search, setSearch] = useState("");
  const pickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        pickerRef.current &&
        !pickerRef.current.contains(event.target as Node) &&
        triggerRef.current &&
        !triggerRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose, triggerRef]);

  const emojis = search
    ? COMMON_EMOJIS.filter((e) => e.includes(search))
    : COMMON_EMOJIS;

  return (
    <div
      ref={pickerRef}
      className="absolute bottom-full right-0 z-50 mb-2 w-72 rounded-lg border bg-white shadow-xl"
    >
      {/* Search */}
      <div className="border-b p-2">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search emoji..."
          className="w-full rounded-md border px-2 py-1 text-sm outline-none focus:border-[#4A154B] focus:ring-1 focus:ring-[#4A154B]"
          autoFocus
        />
      </div>

      {/* Emoji grid */}
      <div className="max-h-48 overflow-y-auto p-2">
        <div className="grid grid-cols-8 gap-1">
          {emojis.map((emoji, i) => (
            <button
              key={`${emoji}-${i}`}
              onClick={() => onSelect(emoji)}
              className="flex h-8 w-8 items-center justify-center rounded text-lg hover:bg-gray-100"
            >
              {emoji}
            </button>
          ))}
        </div>
        {emojis.length === 0 && (
          <p className="py-4 text-center text-sm text-gray-400">No emojis found</p>
        )}
      </div>
    </div>
  );
}
