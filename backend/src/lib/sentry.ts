import * as Sentry from "@sentry/node";
import type { NextFunction, Request, Response } from "express";
import { env } from "./env.js";

export const initSentry = () => {
  if (!env.SENTRY_DSN) return;

  Sentry.init({
    dsn: env.SENTRY_DSN,
    tracesSampleRate: 0.2,
    environment: env.NODE_ENV
  });
};

export const sentryErrorHandler = () => {
  return (err: Error, _req: Request, _res: Response, next: NextFunction) => {
    if (env.SENTRY_DSN) {
      Sentry.captureException(err);
    }
    next(err);
  };
};
