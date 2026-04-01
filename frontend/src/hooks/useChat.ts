import { useMutation } from "@tanstack/react-query";
import { api } from "../lib/api";
import { demoChatReply, demoFeed } from "../lib/demoData";

export const useChat = () =>
  useMutation({
    mutationFn: async (message: string) => {
      try {
        const result = await api<{ message: string; retrieval: Array<Record<string, unknown>> }>("/ai/chat", {
          method: "POST",
          body: JSON.stringify({ message })
        });
        return { ...result, mode: "live" as const };
      } catch (error) {
        const details = error instanceof Error ? error.message : "Backend unavailable";
        return {
          message: `${demoChatReply}\n\nDemo mode is active because the backend chat route could not be reached: ${details}.`,
          retrieval: demoFeed.slice(0, 3).map((item) => ({ ...item, prompt: message })),
          mode: "demo" as const
        };
      }
    }
  });
