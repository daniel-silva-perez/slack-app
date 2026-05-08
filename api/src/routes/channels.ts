import { Router, type IRouter } from "express";
import { ChannelSchema } from "@repo/utils";
import { prisma } from "../lib/prisma";
import { authMiddleware, type AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/error";

const router: IRouter = Router({ mergeParams: true });

// GET /api/workspaces/:id/channels — List channels
router.get("/", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { id: workspaceId } = req.params;

    // Verify user is a member of the workspace
    const member = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: req.user!.id,
          workspaceId,
        },
      },
    });

    if (!member) {
      throw new AppError("FORBIDDEN", "You are not a member of this workspace", 403);
    }

    const channels = await prisma.channel.findMany({
      where: { workspaceId },
      orderBy: { createdAt: "asc" },
      include: {
        _count: {
          select: {
            messages: true,
          },
        },
      },
    });

    res.json({
      channels: channels.map((c) => ({
        ...c,
        messageCount: c._count.messages,
        _count: undefined,
      })),
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/workspaces/:id/channels — Create channel
router.post("/", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { id: workspaceId } = req.params;
    const data = ChannelSchema.parse(req.body);

    // Verify user is a member of the workspace
    const member = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: req.user!.id,
          workspaceId,
        },
      },
    });

    if (!member) {
      throw new AppError("FORBIDDEN", "You are not a member of this workspace", 403);
    }

    // Check for duplicate channel name in workspace
    const existing = await prisma.channel.findFirst({
      where: {
        workspaceId,
        name: data.name,
      },
    });

    if (existing) {
      throw new AppError(
        "DUPLICATE_ERROR",
        "A channel with this name already exists in this workspace",
        409,
        { name: ["Channel name must be unique within workspace"] }
      );
    }

    const channel = await prisma.channel.create({
      data: {
        name: data.name,
        type: data.type,
        workspaceId,
        createdBy: req.user!.id,
      },
    });

    res.status(201).json({ channel });
  } catch (err) {
    next(err);
  }
});

// GET /api/channels/:id — Get channel with recent messages
router.get("/:id", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const channel = await prisma.channel.findUnique({
      where: { id },
      include: {
        workspace: true,
        messages: {
          take: 50,
          orderBy: { createdAt: "desc" },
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
        },
      },
    });

    if (!channel) {
      throw new AppError("NOT_FOUND", "Channel not found", 404);
    }

    // Verify user is a member of the workspace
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

    res.json({
      channel: {
        ...channel,
        messages: channel.messages.reverse().map((m) => ({
          ...m,
          replyCount: m._count.replies,
          _count: undefined,
        })),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/channels/:id/messages — Paginated messages (cursor-based)
router.get("/:id/messages", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { id: channelId } = req.params;
    const cursor = req.query.cursor as string | undefined;
    const limit = Math.min(parseInt(req.query.limit as string) || 50, 100);

    const channel = await prisma.channel.findUnique({
      where: { id: channelId },
      select: { workspaceId: true },
    });

    if (!channel) {
      throw new AppError("NOT_FOUND", "Channel not found", 404);
    }

    // Verify user is a member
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

    const messages = await prisma.message.findMany({
      where: { channelId },
      take: limit + 1,
      skip: cursor ? 1 : 0,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: { createdAt: "desc" },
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

    let nextCursor: string | undefined;
    if (messages.length > limit) {
      const nextItem = messages.pop();
      nextCursor = nextItem?.id;
    }

    res.json({
      messages: messages
        .reverse()
        .map((m) => ({
          ...m,
          replyCount: m._count.replies,
          _count: undefined,
        })),
      nextCursor,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
