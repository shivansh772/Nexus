import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../lib/env.js";

type JwtPayload = {
  sub: string;
  email: string;
  name: string;
  avatarUrl?: string;
};

const guestUser = {
  id: "guest-demo-user",
  email: "guest@nexus.local",
  name: "Guest Explorer",
  avatarUrl: null
};

export const attachOptionalUser = (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

  if (!token) {
    if (env.NODE_ENV === "development" && env.DEV_GUEST_MODE !== false) {
      req.user = guestUser;
    }
    return next();
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      avatarUrl: payload.avatarUrl ?? null
    };
    next();
  } catch {
    if (env.NODE_ENV === "development" && env.DEV_GUEST_MODE !== false) {
      req.user = guestUser;
      return next();
    }
    return next();
  }
};

export const requireAuth = (req: Request, res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

  if (!token) {
    if (env.NODE_ENV === "development" && env.DEV_GUEST_MODE !== false) {
      req.user = guestUser;
      return next();
    }
    return res.status(401).json({ error: "Missing auth token" });
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    req.user = {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      avatarUrl: payload.avatarUrl ?? null
    };
    next();
  } catch {
    if (env.NODE_ENV === "development" && env.DEV_GUEST_MODE !== false) {
      req.user = guestUser;
      return next();
    }
    res.status(401).json({ error: "Invalid auth token" });
  }
};
