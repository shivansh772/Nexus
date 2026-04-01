type Props = {
  onDropSave: (itemId: string) => void;
};

export const SaveDock = ({ onDropSave }: Props) => (
  <div
    onDragOver={(event) => event.preventDefault()}
    onDrop={(event) => {
      event.preventDefault();
      const itemId = event.dataTransfer.getData("item-id");
      if (itemId) onDropSave(itemId);
    }}
    className="rounded-[32px] border border-dashed border-accent/40 bg-[linear-gradient(135deg,rgba(242,101,34,0.14),rgba(255,255,255,0.68))] p-5 text-sm text-ink shadow-float"
  >
    <p className="text-xs uppercase tracking-[0.25em] text-ink/50">Drag to save</p>
    <h3 className="mt-2 font-display text-2xl leading-tight">Drop any card here to stash it in your library.</h3>
    <p className="mt-2 text-sm leading-6 text-ink/65">Perfect for a hackathon demo even before full account sync is wired up.</p>
  </div>
);
