import { Router, type IRouter } from "express";
import { MessageSchema } from "@repo/utils";
import { prisma } from "../lib/prisma";
import { authMiddleware, type AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/error";

const router: IRouter = Router({ mergeParams: true });

// POST /api/channels/:id/messages — Create message
router.post("/", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { id: channelId } = req.params;
    const data = MessageSchema.parse(req.body);

    // Verify user has access to the channel
    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      select: { workspaceId: true },
    });

    if (!channel) {
      throw new AppError("NOT_FOUND", "Channel not found", 404);
    }

    const member = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: req.user!.id,
          workspaceId: channel.workspaceId,
        },
      },
    });

    if (!member) {
      throw new AppError("FORBIDDEN", "You are not a member of this workspace", 403);
    }

    // If parentId is provided, verify the parent message exists in this channel
    if (data.parentId) {
      const parent = await prisma.message.findFirst({
        where: {
          id: data.parentId,
          channelId,
        },
      });

      if (!parent) {
        throw new AppError("NOT_FOUND", "Parent message not found in this channel", 404);
      }
    }

    const message = await prisma.message.create({
      data: {
        content: data.content,
        channelId,
        userId: req.user!.id,
        parentId: data.parentId || null,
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
        _count: {
          select: {
            replies: true,
          },
        },
      },
    });

    res.status(201).json({
      message: {
        ...message,
        replyCount: message._count.replies,
        _count: undefined,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

// Router for /api/messages/:id/* routes (mounted separately)
export const messageActionsRouter: IRouter = Router();

// POST /api/messages/:id/react — Add/remove reaction
messageActionsRouter.post(
  "/:id/react",
  authMiddleware,
  async (req: AuthRequest, res, next) => {
    try {
      const { id: messageId } = req.params;
      const { emoji } = req.body as { emoji: string };

      if (!emoji || typeof emoji !== "string") {
        throw new AppError("VALIDATION_ERROR", "Emoji is required", 400, {
          emoji: ["Emoji is required"],
        });
      }

      // Verify the message exists and user has access
      const message = await prisma.message.findUnique({
        where: { id: messageId },
        include: {
          channel: {
            select: { workspaceId: true },
          },
        },
      });

      if (!message) {
        throw new AppError("NOT_FOUND", "Message not found", 404);
      }

      const member = await prisma.workspaceMember.findUnique({
        where: {
          userId_workspaceId: {
            userId: req.user!.id,
            workspaceId: message.channel.workspaceId,
          },
        },
      });

      if (!member) {
        throw new AppError("FORBIDDEN", "You are not a member of this workspace", 403);
      }

      // Toggle reaction
      const existing = await prisma.reaction.findUnique({
        where: {
          messageId_userId_emoji: {
            messageId,
            userId: req.user!.id,
            emoji,
          },
        },
      });

      if (existing) {
        await prisma.reaction.delete({
          where: { id: existing.id },
        });
        res.json({ action: "removed", messageId, emoji });
      } else {
        const reaction = await prisma.reaction.create({
          data: {
            emoji,
            messageId,
            userId: req.user!.id,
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
        res.status(201).json({ action: "added", reaction });
      }
    } catch (err) {
      next(err);
    }
  }
);

// GET /api/messages/:id/thread — Get thread replies
messageActionsRouter.get(
  "/:id/thread",
  authMiddleware,
  async (req: AuthRequest, res, next) => {
    try {
      const { id: parentId } = req.params;
      const cursor = req.query.cursor as string | undefined;
      const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);

      // Verify the parent message exists and user has access
      const parentMessage = await prisma.message.findUnique({
        where: { id: parentId },
        include: {
          channel: {
            select: { workspaceId: true },
          },
        },
      });

      if (!parentMessage) {
        throw new AppError("NOT_FOUND", "Message not found", 404);
      }

      const member = await prisma.workspaceMember.findUnique({
        where: {
          userId_workspaceId: {
            userId: req.user!.id,
            workspaceId: parentMessage.channel.workspaceId,
          },
        },
      });

      if (!member) {
        throw new AppError("FORBIDDEN", "You are not a member of this workspace", 403);
      }

      // Get parent message with full details
      const parent = await prisma.message.findUnique({
        where: { id: parentId },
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

      // Get thread replies
      const replies = await prisma.message.findMany({
        where: { parentId },
        take: limit + 1,
        skip: cursor ? 1 : 0,
        cursor: cursor ? { id: cursor } : undefined,
        orderBy: { createdAt: "asc" },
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

      let nextCursor: string | undefined;
      if (replies.length > limit) {
        const nextItem = replies.pop();
        nextCursor = nextItem?.id;
      }

      res.json({
        parent,
        replies,
        nextCursor,
      });
    } catch (err) {
      next(err);
    }
  }
);
