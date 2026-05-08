"use client";

import { io, Socket } from "socket.io-client";

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3001";

let socketInstance: Socket | null = null;

export function getSocket(): Socket {
  if (!socketInstance) {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;

    socketInstance = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      randomizationFactor: 0.5,
      auth: {
        token,
      },
    });

    socketInstance.on("connect", () => {
      console.log("[Socket] Connected:", socketInstance?.id);
    });

    socketInstance.on("disconnect", (reason) => {
      console.log("[Socket] Disconnected:", reason);
    });

    socketInstance.on("connect_error", (error) => {
      console.error("[Socket] Connection error:", error.message);
    });

    socketInstance.on("reconnect", (attemptNumber) => {
      console.log("[Socket] Reconnected after", attemptNumber, "attempts");
    });

    socketInstance.on("reconnect_failed", () => {
      console.error("[Socket] Reconnection failed after all attempts");
    });
  }

  return socketInstance;
}

export function disconnectSocket(): void {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
}

export function reconnectSocket(): void {
  if (socketInstance) {
    const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
    socketInstance.auth = { token };
    socketInstance.connect();
  }
}

// Re-export the singleton for direct use
export const socket = typeof window !== "undefined" ? getSocket() : (null as unknown as Socket);

// Types for socket events
export interface SocketMessage {
  id: string;
  content: string;
  channelId: string;
  userId: string;
  parentId?: string;
  createdAt: string;
  user?: {
    id: string;
    username: string;
    displayName: string;
    avatar?: string;
  };
}

export interface TypingEvent {
  channelId: string;
  userId: string;
  username: string;
  isTyping: boolean;
}

export interface ReactionEvent {
  messageId: string;
  emoji: string;
  userId: string;
  action: "add" | "remove";
}

export interface PresenceEvent {
  userId: string;
  status: "online" | "away" | "offline";
}
