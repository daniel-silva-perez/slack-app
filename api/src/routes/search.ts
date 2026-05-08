import { Router, type IRouter } from "express";
import { prisma } from "../lib/prisma";
import { authMiddleware, type AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/error";

const router: IRouter = Router();

// GET /api/search?q=query — Search messages across user's channels
router.get("/", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const query = req.query.q as string;
    const workspaceId = req.query.workspace as string | undefined;

    if (!query || query.trim().length === 0) {
      throw new AppError("VALIDATION_ERROR", "Search query is required", 400, {
        q: ["Search query is required"],
      });
    }

    // Get all workspaces the user is a member of
    const memberships = await prisma.workspaceMember.findMany({
      where: { userId: req.user!.id },
      select: { workspaceId: true },
    });

    const workspaceIds = memberships.map((m) => m.workspaceId);

    // If a specific workspace is requested, validate membership
    let targetWorkspaceIds = workspaceIds;
    if (workspaceId) {
      if (!workspaceIds.includes(workspaceId)) {
        throw new AppError("FORBIDDEN", "You are not a member of this workspace", 403);
      }
      targetWorkspaceIds = [workspaceId];
    }

    // Get all channels in those workspaces
    const channels = await prisma.channel.findMany({
      where: {
        workspaceId: { in: targetWorkspaceIds },
      },
      select: { id: true },
    });

    const channelIds = channels.map((c) => c.id);

    // Search messages in those channels
    const searchTerm = query.trim();
    const messages = await prisma.message.findMany({
      where: {
        channelId: { in: channelIds },
        content: {
          contains: searchTerm,
          mode: "insensitive",
        },
        parentId: null, // Only top-level messages (not thread replies)
      },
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
        channel: {
          select: {
            id: true,
            name: true,
            workspaceId: true,
            workspace: {
              select: {
                id: true,
                name: true,
                slug: true,
              },
            },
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

    res.json({
      query: searchTerm,
      results: messages.map((m) => ({
        ...m,
        replyCount: m._count.replies,
        _count: undefined,
      })),
      total: messages.length,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
