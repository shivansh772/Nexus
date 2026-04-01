import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import { env } from "../lib/env.js";

const openai = env.OPENAI_API_KEY ? new OpenAI({ apiKey: env.OPENAI_API_KEY }) : null;
const anthropic = env.ANTHROPIC_API_KEY ? new Anthropic({ apiKey: env.ANTHROPIC_API_KEY }) : null;

const tasteContextPrompt = (profile: unknown, retrieval: unknown[], recentInteractions: unknown[], crossDomainPatterns: unknown[]) =>
  `You are Nexus AI, a cross-domain recommendation copilot.
Use the user's taste profile, recent interactions, retrieved items, and cross-domain patterns to personalize every answer.
Always explain recommendations in concrete language like: "We think you'll love this because you enjoyed X and Y."
When useful, connect mediums such as music to film, podcasts to news, and videos to albums.
Taste profile: ${JSON.stringify(profile)}
Recent interactions: ${JSON.stringify(recentInteractions)}
Cross-domain patterns: ${JSON.stringify(crossDomainPatterns)}
Retrieved items: ${JSON.stringify(retrieval)}`;

export const generateExplanation = async (input: {
  prompt: string;
  tasteProfile: unknown;
  retrieval: unknown[];
  recentInteractions?: unknown[];
  crossDomainPatterns?: unknown[];
}) => {
  const system = tasteContextPrompt(
    input.tasteProfile,
    input.retrieval,
    input.recentInteractions ?? [],
    input.crossDomainPatterns ?? []
  );
  if (openai) {
    const response = await openai.responses.create({
      model: env.OPENAI_MODEL,
      input: [
        { role: "system", content: system },
        { role: "user", content: input.prompt }
      ]
    });
    return response.output_text;
  }

  if (anthropic) {
    const response = await anthropic.messages.create({
      model: "claude-3-7-sonnet-latest",
      max_tokens: 600,
      system,
      messages: [{ role: "user", content: input.prompt }]
    });
    const text = response.content.find((block) => block.type === "text");
    return text?.text ?? "No response";
  }

  return "Nexus sees a pattern toward atmospheric storytelling, curious genre blends, and recommendations that reward repeat listening or viewing.";
};

export const buildDigestPrompt = async (input: {
  tasteProfile: unknown;
  topRecommendations: unknown[];
  recentInteractions?: unknown[];
  crossDomainPatterns?: unknown[];
}) =>
  generateExplanation({
    prompt:
      "Write a concise weekly digest summarizing new releases across domains, include 5 personalized picks and one cross-domain insight.",
    tasteProfile: input.tasteProfile,
    retrieval: input.topRecommendations,
    recentInteractions: input.recentInteractions,
    crossDomainPatterns: input.crossDomainPatterns
  });
