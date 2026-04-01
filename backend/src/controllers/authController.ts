import type { Request, Response } from "express";
import { z } from "zod";
import { loginUser, loginWithGoogle, registerUser } from "../services/authService.js";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export const register = async (req: Request, res: Response) => {
  const payload = registerSchema.parse(req.body);
  const result = await registerUser(payload);
  res.status(201).json(result);
};

export const login = async (req: Request, res: Response) => {
  const payload = loginSchema.parse(req.body);
  const result = await loginUser(payload);
  res.json(result);
};

export const googleAuth = async (req: Request, res: Response) => {
  const token = z.object({ idToken: z.string() }).parse(req.body);
  const result = await loginWithGoogle(token.idToken);
  res.json(result);
};
