import { Router, type IRouter } from "express";
import { hashPassword, verifyPassword, createJWT } from "@repo/utils";
import { RegisterSchema, LoginSchema } from "@repo/utils";
import { prisma } from "../lib/prisma";
import { authMiddleware, type AuthRequest } from "../middleware/auth";
import { AppError } from "../middleware/error";

const router: IRouter = Router();

// POST /api/auth/register
router.post("/register", async (req, res, next) => {
  try {
    const data = RegisterSchema.parse(req.body);

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: data.email }, { username: data.username }],
      },
    });

    if (existingUser) {
      throw new AppError(
        "DUPLICATE_ERROR",
        "A user with this email or username already exists",
        409
      );
    }

    const hashedPassword = await hashPassword(data.password);

    const user = await prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        password: hashedPassword,
        displayName: data.displayName || data.username,
      },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        avatar: true,
        status: true,
        createdAt: true,
      },
    });

    const secret = process.env.JWT_SECRET || "fallback-secret";
    const token = await createJWT(
      {
        userId: user.id,
        email: user.email,
        username: user.username,
      },
      secret
    );

    res.status(201).json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar ?? undefined,
      },
      token,
    });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login
router.post("/login", async (req, res, next) => {
  try {
    const data = LoginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user) {
      throw new AppError("UNAUTHORIZED", "Invalid email or password", 401);
    }

    const isValid = await verifyPassword(data.password, user.password);
    if (!isValid) {
      throw new AppError("UNAUTHORIZED", "Invalid email or password", 401);
    }

    const secret = process.env.JWT_SECRET || "fallback-secret";
    const token = await createJWT(
      {
        userId: user.id,
        email: user.email,
        username: user.username,
      },
      secret
    );

    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        avatar: user.avatar ?? undefined,
      },
      token,
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/me
router.get("/me", authMiddleware, async (req: AuthRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        username: true,
        displayName: true,
        avatar: true,
        status: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AppError("NOT_FOUND", "User not found", 404);
    }

    res.json({
      id: user.id,
      username: user.username,
      email: user.email,
      avatar: user.avatar ?? undefined,
      displayName: user.displayName,
      status: user.status,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
