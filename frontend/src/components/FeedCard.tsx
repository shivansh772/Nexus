import { useState } from "react";
import { Bookmark, Check, ExternalLink, ThumbsDown, ThumbsUp } from "lucide-react";

type Props = {
  item: any;
  onSave: (id: string) => void;
  onInteract?: (id: string, type: "LIKE" | "DISLIKE") => void;
};

export const FeedCard = ({ item, onSave }: Props) => (
  <article
    draggable
    onDragStart={(event) => event.dataTransfer.setData("item-id", item.id)}
    className="group overflow-hidden rounded-[32px] border border-white/60 bg-panel shadow-float transition duration-300 hover:-translate-y-1.5"
  >
    <div className="relative aspect-[16/10] overflow-hidden bg-black/5">
      {item.imageUrl ? (
        <img src={item.imageUrl} alt={item.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
      ) : null}
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
      <div className="absolute left-4 top-4 rounded-full border border-white/25 bg-black/35 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-white">
        {item.type}
      </div>
    </div>
    <div className="space-y-4 p-5">
      <div className="flex items-center justify-between text-xs uppercase tracking-[0.25em] text-muted">
        <span>Ranked by Nexus</span>
        <span>{Math.round((item.hybridScore ?? 0) * 100)}%</span>
      </div>
const domainColors: Record<string, string> = {
  MUSIC: "bg-emerald-600/90 text-white border-emerald-400/40",
  FILM: "bg-indigo-600/90 text-white border-indigo-400/40",
  PODCAST: "bg-amber-600/90 text-white border-amber-400/40",
  NEWS: "bg-sky-600/90 text-white border-sky-400/40",
  VIDEO: "bg-rose-600/90 text-white border-rose-400/40",
  BOOK: "bg-purple-600/90 text-white border-purple-400/40"
};

const domainIcons: Record<string, string> = {
  MUSIC: "🎵",
  FILM: "🎬",
  PODCAST: "🎙️",
  NEWS: "📰",
  VIDEO: "🎥",
  BOOK: "📚"
};

export const FeedCard = ({ item, onSave, onInteract }: Props) => {
  const [saved, setSaved] = useState(() => {
    return Boolean(window.localStorage.getItem(`nexus-saved-${item.id}`));
  });
  const [userVote, setUserVote] = useState<"LIKE" | "DISLIKE" | null>(null);

  const handleSave = () => {
    setSaved((prev) => !prev);
    onSave(item.id);
  };

  const handleVote = (voteType: "LIKE" | "DISLIKE") => {
    const nextVote = userVote === voteType ? null : voteType;
    setUserVote(nextVote);
    if (nextVote && onInteract) {
      onInteract(item.id, nextVote);
    }
  };

  const domainBadgeStyle = domainColors[item.type] || "bg-black/60 text-white border-white/20";
  const iconEmoji = domainIcons[item.type] || "✨";
  const matchPct = Math.round((item.hybridScore ?? 0.85) * 100);

  return (
    <article
      draggable
      onDragStart={(event) => event.dataTransfer.setData("item-id", item.id)}
      className="group flex flex-col justify-between overflow-hidden rounded-[32px] border border-white/60 bg-panel shadow-float transition duration-300 hover:-translate-y-1.5"
    >
      <div>
        <h3 className="font-display text-2xl leading-tight text-ink">{item.title}</h3>
        <p className="mt-2 text-sm leading-6 text-ink/70">{item.description}</p>
        <div className="relative aspect-[16/10] overflow-hidden bg-black/5">
          {item.imageUrl ? (
            <img
              src={item.imageUrl}
              alt={item.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-neutral-200 to-neutral-300 text-4xl">
              {iconEmoji}
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent" />
          <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wider backdrop-blur-md shadow-sm ${domainBadgeStyle}">
            <span>{iconEmoji}</span>
            <span>{item.type}</span>
          </div>
          <div className="absolute right-4 top-4 rounded-full border border-white/30 bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
            {matchPct}% Match
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-muted">
            <span>Nexus Hybrid Engine</span>
            {item.metadata?.genre || item.metadata?.category || item.metadata?.topic ? (
              <span className="font-medium text-accent">
                {String(item.metadata.genre || item.metadata.category || item.metadata.topic)}
              </span>
            ) : null}
          </div>
          <h3 className="mt-2 font-display text-2xl leading-tight text-ink line-clamp-2">{item.title}</h3>
          <p className="mt-2 text-sm leading-6 text-ink/70 line-clamp-3">{item.description}</p>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <a href={item.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-accent">
          Open source
        </a>

      <div className="flex items-center justify-between border-t border-black/5 p-5 pt-3">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            title="Like this recommendation"
            onClick={() => handleVote("LIKE")}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
              userVote === "LIKE"
                ? "border-emerald-500 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40"
                : "border-black/10 bg-white/70 text-ink/60 hover:bg-white hover:text-ink"
            }`}
          >
            <ThumbsUp className="h-4 w-4" />
          </button>
          <button
            type="button"
            title="Dislike / less like this"
            onClick={() => handleVote("DISLIKE")}
            className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
              userVote === "DISLIKE"
                ? "border-rose-500 bg-rose-50 text-rose-600 dark:bg-rose-950/40"
                : "border-black/10 bg-white/70 text-ink/60 hover:bg-white hover:text-ink"
            }`}
          >
            <ThumbsDown className="h-4 w-4" />
          </button>
          <a
            href={item.url}
            target="_blank"
            rel="noreferrer"
            className="ml-1 flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
          >
            <span>Source</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <button
          type="button"
          onClick={() => onSave(item.id)}
          className="rounded-full border border-accent/20 bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm"
          onClick={handleSave}
          className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold shadow-sm transition ${
            saved
              ? "border border-emerald-500 bg-emerald-600 text-white"
              : "border border-accent/20 bg-accent text-white hover:opacity-90"
          }`}
        >
          Save
          {saved ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Saved</span>
            </>
          ) : (
            <>
              <Bookmark className="h-3.5 w-3.5" />
              <span>Save</span>
            </>
          )}
        </button>
      </div>
    </div>
  </article>
);
    </article>
  );
};

