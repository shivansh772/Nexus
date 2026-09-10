import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { OAuth2Client } from "google-auth-library";
import { prisma } from "../lib/prisma.js";
import { env } from "../lib/env.js";

const googleClient = env.GOOGLE_CLIENT_ID ? new OAuth2Client(env.GOOGLE_CLIENT_ID) : null;

const signToken = (user: { id: string; email: string; name: string; avatarUrl: string | null }) =>
  jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      avatarUrl: user.avatarUrl ?? undefined
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] }
  );

const createSession = async (userId: string, token: string) => {
  await prisma.session.create({
    data: {
      userId,
      token
    }
  });
};

export const registerUser = async (payload: { email: string; password: string; name: string }) => {
  const passwordHash = await bcrypt.hash(payload.password, 10);
  const user = await prisma.user.create({
    data: {
      email: payload.email,
      name: payload.name,
      passwordHash,
      tasteVector: {
        novelty: 0.5,
        depth: 0.5,
        energy: 0.5,
        introspection: 0.5,
        mainstream: 0.5,
        experimentation: 0.5
      },
      tasteBadges: ["Explorer"]
    }
  });

  const token = signToken(user);
  await createSession(user.id, token);
  return { user, token };
};

export const loginUser = async (payload: { email: string; password: string }) => {
  const user = await prisma.user.findUnique({ where: { email: payload.email } });
  if (!user?.passwordHash) {
    throw new Error("Invalid credentials");
  }

  const isValid = await bcrypt.compare(payload.password, user.passwordHash);
  if (!isValid) {
    throw new Error("Invalid credentials");
  }

  const token = signToken(user);
  await createSession(user.id, token);
  return { user, token };
};

export const loginWithGoogle = async (idToken: string) => {
  if (!googleClient || !env.GOOGLE_CLIENT_ID) {
    throw new Error("Google auth is not configured");
  }

  const ticket = await googleClient.verifyIdToken({
    idToken,
    audience: env.GOOGLE_CLIENT_ID
  });
  const payload = ticket.getPayload();
  if (!payload?.email) {
    throw new Error("Google account did not return an email");
  }

  const user = await prisma.user.upsert({
    where: { email: payload.email },
    update: {
      googleId: payload.sub,
      name: payload.name ?? payload.email.split("@")[0],
      avatarUrl: payload.picture
    },
    create: {
      email: payload.email,
      googleId: payload.sub,
      name: payload.name ?? payload.email.split("@")[0],
      avatarUrl: payload.picture,
      tasteVector: {
        novelty: 0.6,
        depth: 0.5,
        energy: 0.4,
        introspection: 0.6,
        mainstream: 0.3,
        experimentation: 0.7
      },
      tasteBadges: ["Cross-Domain Beginner"]
    }
  });

  const token = signToken(user);
  await createSession(user.id, token);
  return { user, token };
};
