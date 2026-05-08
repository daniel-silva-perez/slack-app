"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { searchMessages, mockChannels } from "@/lib/mock-data";
import { formatDistanceToNow } from "date-fns";
import { X, Search, Hash, MessageSquare } from "lucide-react";

interface SearchModalProps {
  workspaceSlug: string;
  onClose: () => void;
}

export function SearchModal({ workspaceSlug, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<ReturnType<typeof searchMessages>>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    if (query.length >= 2) {
      const searchResults = searchMessages(query);
      setResults(searchResults);
    } else {
      setResults([]);
    }
  }, [query]);

  // Close on escape
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [onClose]);

  // Group results by channel
  const groupedResults = results.reduce(
    (acc, result) => {
      const channelName = result.channelName;
      if (!acc[channelName]) acc[channelName] = [];
      acc[channelName].push(result);
      return acc;
    },
    {} as Record<string, typeof results>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 pt-[10vh]">
      <div className="w-full max-w-2xl rounded-lg bg-white shadow-2xl">
        {/* Search input */}
        <div className="flex items-center gap-3 border-b px-4 py-3">
          <Search className="h-5 w-5 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search messages..."
            className="flex-1 text-lg outline-none placeholder:text-gray-400"
          />
          <button
            onClick={onClose}
            className="rounded p-1 text-gray-500 hover:bg-gray-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto">
          {query.length < 2 && (
            <div className="px-4 py-8 text-center text-sm text-gray-500">
              <Search className="mx-auto mb-2 h-8 w-8 text-gray-300" />
              <p>Type at least 2 characters to search</p>
            </div>
          )}

          {query.length >= 2 && results.length === 0 && (
            <div className="px-4 py-8 text-center text-sm text-gray-500">
              <MessageSquare className="mx-auto mb-2 h-8 w-8 text-gray-300" />
              <p>No results found for &quot;{query}&quot;</p>
            </div>
          )}

          {Object.entries(groupedResults).map(([channelName, channelResults]) => (
            <div key={channelName}>
              <div className="sticky top-0 flex items-center gap-1.5 bg-gray-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
                <Hash className="h-3 w-3" />
                {channelName}
              </div>
              {channelResults.map(({ message }) => {
                const user = message.user;
                return (
                  <button
                    key={message.id}
                    onClick={() => {
                      const channel = mockChannels.find(
                        (c) => c.id === message.channelId
                      );
                      if (channel) {
                        router.push(
                          `/w/${workspaceSlug}/c/${channel.id}`
                        );
                      }
                      onClose();
                    }}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-gray-50 transition-colors"
                  >
                    {user?.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.displayName}
                        className="mt-0.5 h-8 w-8 shrink-0 rounded-full"
                      />
                    ) : (
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4A154B] text-xs text-white">
                        {(user?.displayName || "U")[0].toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline gap-2">
                        <span className="text-sm font-semibold text-gray-900">
                          {user?.displayName || "Unknown"}
                        </span>
                        <span className="text-xs text-gray-400">
                          {formatDistanceToNow(new Date(message.createdAt), {
                            addSuffix: true,
                          })}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-2 text-sm text-gray-700">
                        {message.content}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {/* Footer */}
        {results.length > 0 && (
          <div className="border-t px-4 py-2 text-xs text-gray-400">
            {results.length} result{results.length !== 1 ? "s" : ""} found
          </div>
        )}
      </div>
    </div>
  );
}


