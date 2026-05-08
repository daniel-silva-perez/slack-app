import { Request, Response, NextFunction } from "express";
import { verifyJWT } from "@repo/utils";

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    username: string;
  };
}

export async function authMiddleware(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      res.status(401).json({
        error: {
          code: "UNAUTHORIZED",
          message: "Authorization header is required",
        },
      });
      return;
    }

    const parts = authHeader.split(" ");
    if (parts.length !== 2 || parts[0] !== "Bearer") {
      res.status(401).json({
        error: {
          code: "UNAUTHORIZED",
          message: "Authorization header must be Bearer token",
        },
      });
      return;
    }

    const token = parts[1];
    const secret = process.env.JWT_SECRET || "fallback-secret";
    const payload = await verifyJWT(token, secret);

    const userId = payload.userId as string;
    const email = payload.email as string;
    const username = payload.username as string;

    if (!userId || !email || !username) {
      res.status(401).json({
        error: {
          code: "UNAUTHORIZED",
          message: "Invalid token payload",
        },
      });
      return;
    }

    req.user = { id: userId, email, username };
    next();
  } catch {
    res.status(401).json({
      error: {
        code: "UNAUTHORIZED",
        message: "Invalid or expired token",
      },
    });
  }
}
