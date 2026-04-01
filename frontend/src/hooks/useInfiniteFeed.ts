import { useInfiniteQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { demoBridges, demoFeed } from "../lib/demoData";

type FeedResponse = {
  items: Array<Record<string, unknown>>;
  bridges: Array<Record<string, unknown>>;
  nextPage: number | null;
};

export const useInfiniteFeed = (query: string) =>
  useInfiniteQuery({
    queryKey: ["feed", query],
    initialPageParam: 0,
    queryFn: async ({ pageParam }) => {
      try {
        return await api<FeedResponse>(`/feed?query=${encodeURIComponent(query || "discovery")}&page=${pageParam}&limit=12`);
      } catch {
        const page = Number(pageParam);
        const limit = 12;
        const filtered = demoFeed.filter((item) =>
          `${item.title} ${item.description} ${item.type}`.toLowerCase().includes((query || "").toLowerCase())
        );
        const source = filtered.length ? filtered : demoFeed;
        const items = source.slice(page * limit, page * limit + limit);
        return {
          items,
          bridges: demoBridges,
          nextPage: page * limit + limit < source.length ? page + 1 : null
        };
      }
    },
    getNextPageParam: (lastPage) => lastPage.nextPage ?? undefined
  });
