import { Server as HttpServer } from "http";
import { Server as SocketIOServer, Socket } from "socket.io";
import { verifyJWT } from "@repo/utils";
import { prisma } from "./prisma";

export const onlineUsers = new Map<string, string>(); // userId -> socketId

export function createSocketServer(server: HttpServer): SocketIOServer {
  const io = new SocketIOServer(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || "*",
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // JWT authentication middleware
  io.use(async (socket: Socket, next: (err?: Error) => void) => {
    try {
      const token = socket.handshake.auth.token as string | undefined;
      if (!token) {
        return next(new Error("Authentication error: no token provided"));
      }

      const secret = process.env.JWT_SECRET || "fallback-secret";
      const payload = await verifyJWT(token, secret);
      const userId = payload.userId as string;
      const email = payload.email as string;
      const username = payload.username as string;

      if (!userId) {
        return next(new Error("Authentication error: invalid token payload"));
      }

      socket.data.user = { id: userId, email, username };
      next();
    } catch {
      next(new Error("Authentication error: invalid token"));
    }
  });

  io.on("connection", async (socket: Socket) => {
    const user = socket.data.user as { id: string; email: string; username: string };
    console.log(`[Socket] User connected: ${user.username} (${user.id})`);

    // Track online presence
    onlineUsers.set(user.id, socket.id);

    // Join workspace rooms for this user
    const memberships = await prisma.workspaceMember.findMany({
      where: { userId: user.id },
      select: { workspaceId: true },
    });

    for (const member of memberships) {
      const workspaceRoom = `workspace:${member.workspaceId}`;
      void socket.join(workspaceRoom);
    }

    // Broadcast presence update to all workspaces
    for (const member of memberships) {
      io.to(`workspace:${member.workspaceId}`).emit("presence:update", {
        type: "presence",
        payload: {
          userId: user.id,
          username: user.username,
          status: "online",
        },
        timestamp: new Date().toISOString(),
      });
    }

    // Channel room management
    socket.on("join:channel", (channelId: string) => {
      const room = `channel:${channelId}`;
      void socket.join(room);
      console.log(`[Socket] ${user.username} joined ${room}`);
    });

    socket.on("leave:channel", (channelId: string) => {
      const room = `channel:${channelId}`;
      void socket.leave(room);
      console.log(`[Socket] ${user.username} left ${room}`);
    });

    // Message sending
    socket.on("message:send", async (data: { channelId: string; content: string; parentId?: string }) => {
      try {
        const { channelId, content, parentId } = data;

        // Verify user is a member of the workspace that owns this channel
        const channel = await prisma.channel.findUnique({
          where: { id: channelId },
          include: { workspace: true },
        });

        if (!channel) {
          socket.emit("error", { message: "Channel not found" });
          return;
        }

        const member = await prisma.workspaceMember.findUnique({
          where: {
            userId_workspaceId: {
              userId: user.id,
              workspaceId: channel.workspaceId,
            },
          },
        });

        if (!member) {
          socket.emit("error", { message: "Not a member of this workspace" });
          return;
        }

        // Save message to DB
        const message = await prisma.message.create({
          data: {
            content,
            channelId,
            userId: user.id,
            parentId: parentId || null,
          },
          include: {
            user: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatar: true,
              },
            },
            reactions: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                  },
                },
              },
            },
          },
        });

        // Broadcast to channel room
        const room = `channel:${channelId}`;
        io.to(room).emit("message:new", {
          type: "message",
          payload: message,
          timestamp: new Date().toISOString(),
        });
      } catch (err) {
        console.error("[Socket] message:send error:", err);
        socket.emit("error", { message: "Failed to send message" });
      }
    });

    // Typing indicators
    socket.on("message:typing", (data: { channelId: string; isTyping: boolean }) => {
      const room = `channel:${data.channelId}`;
      socket.to(room).emit("message:typing", {
        type: "typing",
        payload: {
          userId: user.id,
          username: user.username,
          channelId: data.channelId,
          isTyping: data.isTyping,
        },
        timestamp: new Date().toISOString(),
      });
    });

    // Reaction add/remove
    socket.on("reaction:add", async (data: { messageId: string; emoji: string }) => {
      try {
        const { messageId, emoji } = data;

        // Check if reaction already exists
        const existing = await prisma.reaction.findUnique({
          where: {
            messageId_userId_emoji: {
              messageId,
              userId: user.id,
              emoji,
            },
          },
        });

        let reaction;
        let action: "added" | "removed";

        if (existing) {
          // Remove reaction (toggle off)
          await prisma.reaction.delete({
            where: { id: existing.id },
          });
          action = "removed";
          reaction = { id: existing.id, messageId, userId: user.id, emoji };
        } else {
          // Add reaction
          reaction = await prisma.reaction.create({
            data: {
              emoji,
              messageId,
              userId: user.id,
            },
            include: {
              user: {
                select: {
                  id: true,
                  username: true,
                },
              },
            },
          });
          action = "added";
        }

        // Get the message's channel to broadcast to the right room
        const message = await prisma.message.findUnique({
          where: { id: messageId },
          select: { channelId: true },
        });

        if (message) {
          const room = `channel:${message.channelId}`;
          io.to(room).emit("reaction:update", {
            type: "reaction",
            payload: {
              action,
              reaction,
              messageId,
            },
            timestamp: new Date().toISOString(),
          });
        }
      } catch (err) {
        console.error("[Socket] reaction:add error:", err);
        socket.emit("error", { message: "Failed to update reaction" });
      }
    });

    // Presence update
    socket.on("presence:update", (data: { status: string }) => {
      const memberships = Array.from(socket.rooms);
      for (const room of memberships) {
        if (room.startsWith("workspace:")) {
          io.to(room).emit("presence:update", {
            type: "presence",
            payload: {
              userId: user.id,
              username: user.username,
              status: data.status,
            },
            timestamp: new Date().toISOString(),
          });
        }
      }
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log(`[Socket] User disconnected: ${user.username} (${user.id})`);
      onlineUsers.delete(user.id);

      // Broadcast offline presence
      for (const member of memberships) {
        io.to(`workspace:${member.workspaceId}`).emit("presence:update", {
          type: "presence",
          payload: {
            userId: user.id,
            username: user.username,
            status: "offline",
          },
          timestamp: new Date().toISOString(),
        });
      }
    });
  });

  return io;
}
