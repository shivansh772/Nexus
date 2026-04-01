import { Router } from "express";
import { authRateLimiter } from "../middleware/rateLimiter.js";
import { attachOptionalUser, requireAuth } from "../middleware/auth.js";
import { googleAuth, login, register } from "../controllers/authController.js";
import { getUnifiedFeed, exportProfile, saveInteraction } from "../controllers/feedController.js";
import { search } from "../controllers/searchController.js";
import { getMe, getPublicProfile, updateTaste } from "../controllers/userController.js";
import { chat } from "../controllers/aiController.js";
import { follow, socialFeed } from "../controllers/socialController.js";
import { health } from "../controllers/healthController.js";
import { getRecommendations } from "../controllers/recommendationController.js";
import { getTrending } from "../controllers/discoverController.js";
import { importSpotify } from "../controllers/importController.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const apiRouter = Router();

apiRouter.get("/health", asyncHandler(health));
apiRouter.post("/auth/register", authRateLimiter, asyncHandler(register));
apiRouter.post("/auth/login", authRateLimiter, asyncHandler(login));
apiRouter.post("/auth/google", authRateLimiter, asyncHandler(googleAuth));

apiRouter.use(attachOptionalUser);
apiRouter.get("/feed", asyncHandler(getUnifiedFeed));
apiRouter.get("/recommendations/:type", asyncHandler(getRecommendations));
apiRouter.get("/discover/trending", asyncHandler(getTrending));
apiRouter.get("/search", asyncHandler(search));
apiRouter.get("/profile/:id", asyncHandler(getPublicProfile));
apiRouter.post("/ai/chat", asyncHandler(chat));

apiRouter.use(requireAuth);
apiRouter.post("/interactions", asyncHandler(saveInteraction));
apiRouter.get("/me", asyncHandler(getMe));
apiRouter.patch("/me/taste", asyncHandler(updateTaste));
apiRouter.post("/social/follow", asyncHandler(follow));
apiRouter.get("/social/feed", asyncHandler(socialFeed));
apiRouter.post("/import/spotify", asyncHandler(importSpotify));
apiRouter.get("/exports/profile", asyncHandler(exportProfile));
