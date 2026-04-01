type Props = {
  item: any;
  onSave: (id: string) => void;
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
      <div>
        <h3 className="font-display text-2xl leading-tight text-ink">{item.title}</h3>
        <p className="mt-2 text-sm leading-6 text-ink/70">{item.description}</p>
      </div>
      <div className="flex items-center justify-between">
        <a href={item.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-accent">
          Open source
        </a>
        <button
          type="button"
          onClick={() => onSave(item.id)}
          className="rounded-full border border-accent/20 bg-accent px-4 py-2 text-sm font-semibold text-white shadow-sm"
        >
          Save
        </button>
      </div>
    </div>
  </article>
);
