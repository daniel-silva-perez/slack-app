import { Router, type IRouter } from "express";
import { WorkspaceSchema } from "@repo/utils";
import { prisma } from "../lib/prisma";
import { authMiddleware, type AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/error";

const router: IRouter = Router();

// GET /api/workspaces — List user's workspaces
router.get("/", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const memberships = await prisma.workspaceMember.findMany({
      where: { userId: req.user!.id },
      include: {
        workspace: {
          include: {
            owner: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatar: true,
              },
            },
            _count: {
              select: {
                members: true,
                channels: true,
              },
            },
          },
        },
      },
      orderBy: {
        joinedAt: "desc",
      },
    });

    const workspaces = memberships.map((m) => ({
      ...m.workspace,
      memberCount: m.workspace._count.members,
      channelCount: m.workspace._count.channels,
      role: m.role,
      _count: undefined,
    }));

    res.json({ workspaces });
  } catch (err) {
    next(err);
  }
});

// POST /api/workspaces — Create workspace
router.post("/", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const data = WorkspaceSchema.parse(req.body);

    // Check for slug uniqueness
    const existing = await prisma.workspace.findUnique({
      where: { slug: data.slug },
    });

    if (existing) {
      throw new AppError(
        "DUPLICATE_ERROR",
        "A workspace with this slug already exists",
        409,
        { slug: ["Slug is already taken"] }
      );
    }

    const workspace = await prisma.workspace.create({
      data: {
        name: data.name,
        slug: data.slug,
        ownerId: req.user!.id,
        members: {
          create: {
            userId: req.user!.id,
            role: "owner",
          },
        },
        channels: {
          create: {
            name: "general",
            type: "public",
            createdBy: req.user!.id,
          },
        },
      },
      include: {
        owner: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true,
          },
        },
        channels: true,
        _count: {
          select: {
            members: true,
            channels: true,
          },
        },
      },
    });

    res.status(201).json({
      workspace: {
        ...workspace,
        memberCount: workspace._count.members,
        channelCount: workspace._count.channels,
        _count: undefined,
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/workspaces/:id — Get workspace with channels
router.get("/:id", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const member = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: req.user!.id,
          workspaceId: id,
        },
      },
    });

    if (!member) {
      throw new AppError("FORBIDDEN", "You are not a member of this workspace", 403);
    }

    const workspace = await prisma.workspace.findUnique({
      where: { id },
      include: {
        owner: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatar: true,
          },
        },
        channels: {
          orderBy: {
            createdAt: "asc",
          },
        },
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatar: true,
                status: true,
              },
            },
          },
        },
        _count: {
          select: {
            members: true,
            channels: true,
          },
        },
      },
    });

    if (!workspace) {
      throw new AppError("NOT_FOUND", "Workspace not found", 404);
    }

    res.json({
      workspace: {
        ...workspace,
        memberCount: workspace._count.members,
        channelCount: workspace._count.channels,
        _count: undefined,
      },
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/workspaces/:id/join — Join workspace
router.post("/:id/join", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const workspace = await prisma.workspace.findUnique({
      where: { id },
    });

    if (!workspace) {
      throw new AppError("NOT_FOUND", "Workspace not found", 404);
    }

    const existingMember = await prisma.workspaceMember.findUnique({
      where: {
        userId_workspaceId: {
          userId: req.user!.id,
          workspaceId: id,
        },
      },
    });

    if (existingMember) {
      throw new AppError("DUPLICATE_ERROR", "Already a member of this workspace", 409);
    }

    const membership = await prisma.workspaceMember.create({
      data: {
        userId: req.user!.id,
        workspaceId: id,
        role: "member",
      },
      include: {
        workspace: {
          include: {
            owner: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatar: true,
              },
            },
            channels: true,
            _count: {
              select: {
                members: true,
                channels: true,
              },
            },
          },
        },
      },
    });

    res.status(201).json({
      workspace: {
        ...membership.workspace,
        memberCount: membership.workspace._count.members,
        channelCount: membership.workspace._count.channels,
        role: membership.role,
        _count: undefined,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
