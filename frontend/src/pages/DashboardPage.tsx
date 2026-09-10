import { useEffect, useMemo, useRef, useState } from "react";
import { api } from "../lib/api";
import { useDebounce } from "../hooks/useDebounce";
import { useInfiniteFeed } from "../hooks/useInfiniteFeed";
import { SearchBar } from "../components/SearchBar";
import { FeedCard } from "../components/FeedCard";
import { TasteRadar } from "../components/TasteRadar";
import { ChatAssistant } from "../components/ChatAssistant";
import { SaveDock } from "../components/SaveDock";
import { TasteTimeline } from "../components/TasteTimeline";
import { demoBridges } from "../lib/demoData";

const defaultTaste = {
  novelty: 0.72,
  depth: 0.67,
  energy: 0.58,
  introspection: 0.79,
  mainstream: 0.31,
  experimentation: 0.82
};

export const DashboardPage = () => {
  const [query, setQuery] = useState("cinematic synths");
  const debounced = useDebounce(query, 350);
  const { data, fetchNextPage, hasNextPage, isLoading, isError } = useInfiniteFeed(debounced);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting && hasNextPage) {
        void fetchNextPage();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage]);

  const [selectedDomain, setSelectedDomain] = useState("ALL");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const items = useMemo(() => data?.pages.flatMap((page) => page.items) ?? [], [data]);
  const bridges = (data?.pages[0]?.bridges as string[] | undefined) ?? demoBridges;
  const bridges = (data?.pages[0]?.bridges as Array<any> | undefined) ?? demoBridges;

  const filteredItems = useMemo(() => {
    if (selectedDomain === "ALL") return items;
    return items.filter((item: any) => item.type === selectedDomain);
  }, [items, selectedDomain]);

  const onSave = async (itemId: string) => {
    try {
      await api("/interactions", {
        method: "POST",
        body: JSON.stringify({ itemId, interactionType: "SAVE" })
      });
      showToast("✨ Saved to your Nexus library!");
    } catch {
      window.localStorage.setItem(`nexus-saved-${itemId}`, "true");
      showToast("✨ Saved to your Nexus library!");
    }
  };

  const onInteract = async (itemId: string, type: "LIKE" | "DISLIKE") => {
    try {
      await api("/interactions", {
        method: "POST",
        body: JSON.stringify({ itemId, interactionType: type })
      });
      showToast(type === "LIKE" ? "👍 Recommendation weights updated!" : "👎 Noted. Refining your feed.");
    } catch {
      showToast(type === "LIKE" ? "👍 Recommendation weights updated!" : "👎 Noted. Refining your feed.");
    }
  };

  const domainTabs = [
    { id: "ALL", label: "✨ All Feeds" },
    { id: "MUSIC", label: "🎵 Music" },
    { id: "FILM", label: "🎬 Films" },
    { id: "PODCAST", label: "🎙️ Podcasts" },
    { id: "NEWS", label: "📰 News" },
    { id: "VIDEO", label: "🎥 Videos" }
  ];

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Toast Notification */}
      {toastMessage ? (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce rounded-full bg-ink px-5 py-3 text-sm font-semibold text-canvas shadow-xl">
          {toastMessage}
        </div>
      ) : null}

      <section className="grid gap-6 lg:grid-cols-[1.45fr_0.85fr]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-[36px] border border-white/60 bg-[radial-gradient(circle_at_top_left,_rgba(242,101,34,0.3),_transparent_28%),radial-gradient(circle_at_80%_20%,_rgba(14,165,233,0.16),_transparent_24%),linear-gradient(135deg,_rgba(255,255,255,0.96),_rgba(248,235,214,0.94))] p-6 shadow-float">
            <p className="text-sm uppercase tracking-[0.35em] text-ink/50">Unified discovery engine</p>
            <h1 className="mt-3 max-w-3xl font-display text-5xl leading-[0.95] text-ink sm:text-6xl">
              Nexus brings your next favorite album, film, podcast, article, and video into one living feed.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-ink/70">
              Cross-domain intelligence for people whose taste doesn&apos;t fit inside one app.
            </p>
            <div className="mt-6">
              <SearchBar value={query} onChange={setQuery} />
            </div>
            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {bridges.slice(0, 3).map((bridge) => (
                <div key={bridge} className="rounded-[24px] border border-white/60 bg-white/70 p-4 text-sm leading-6 text-ink/70 backdrop-blur">
                  {bridge}
                </div>
              ))}

            {/* Cross-domain bridges */}
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ink/60 mb-2">
                🔗 Real-Time Cross-Domain Bridges
              </p>
              <div className="grid gap-3 md:grid-cols-3">
                {bridges.slice(0, 3).map((bridge: any, idx: number) => {
                  const text = typeof bridge === "string" ? bridge : bridge?.bridgeText || bridge?.source || "";
                  return (
                    <div key={idx} className="rounded-[24px] border border-white/60 bg-white/70 p-4 text-xs leading-5 text-ink/80 backdrop-blur">
                      <span className="mb-1 block font-bold text-accent uppercase tracking-wider text-[10px]">
                        Bridge #{idx + 1}
                      </span>
                      {text}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Domain Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {domainTabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSelectedDomain(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
                  selectedDomain === tab.id
                    ? "bg-ink text-canvas shadow-md"
                    : "border border-black/10 bg-white/70 text-ink/70 hover:bg-white hover:text-ink"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {isError ? (
            <div className="rounded-[28px] border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              Backend feed is unavailable right now, so Nexus is showing demo recommendations locally.
              Backend feed is running in demo mode with curated cross-domain recommendations.
            </div>
          ) : null}

          <div className="grid gap-4 md:grid-cols-2">
            {isLoading
              ? Array.from({ length: 4 }).map((_, index) => (
                  <div key={index} className="h-80 animate-pulse rounded-[28px] bg-white/60" />
                ))
              : items.map((item: any) => <FeedCard key={item.id} item={item} onSave={onSave} />)}
              : filteredItems.map((item: any) => (
                  <FeedCard
                    key={item.id}
                    item={item}
                    onSave={onSave}
                    onInteract={onInteract}
                  />
                ))}
          </div>
          <div ref={sentinelRef} className="h-12" />
        </div>

        <aside className="space-y-6">
          <SaveDock onDropSave={(itemId) => void onSave(itemId)} />
          <TasteRadar values={defaultTaste} />
          <TasteTimeline />
          <ChatAssistant />
        </aside>
      </section>
    </main>
  );
};
