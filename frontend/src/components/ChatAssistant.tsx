import { FormEvent, useState } from "react";
import { useChat } from "../hooks/useChat";

export const ChatAssistant = () => {
  const [prompt, setPrompt] = useState("Find me music similar to Tame Impala but with jazz elements.");
  const chat = useChat();

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void chat.mutate(prompt);
  };

  return (
    <section className="rounded-[32px] border border-white/60 bg-panel p-5 shadow-float">
      <div className="mb-4">
        <p className="text-sm uppercase tracking-[0.25em] text-ink/50">AI Guide</p>
        <h2 className="font-display text-3xl text-ink">Taste concierge</h2>
        <p className="mt-2 text-sm leading-6 text-ink/65">Ask for a vibe, an era, or a strange cross-domain bridge and Nexus will draft a trail.</p>
      </div>
      <form onSubmit={onSubmit} className="space-y-3">
        <textarea
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          rows={4}
          placeholder="Find me music similar to Tame Impala but with jazz elements."
          className="w-full resize-none rounded-[28px] border border-slate-200 bg-white px-4 py-4 text-sm leading-6 text-slate-900 caret-slate-900 outline-none placeholder:text-slate-400"
        />
        <button type="submit" className="rounded-full bg-accent px-5 py-3 text-sm font-semibold text-white shadow-sm">
          Ask Nexus AI
        </button>
      </form>
      <div className="mt-4 rounded-[28px] bg-white px-4 py-4 text-sm leading-6 text-slate-700">
        <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-400">
          <span>{chat.data?.mode === "live" ? "Live AI output" : "Demo fallback"}</span>
        </div>
        {chat.isPending
          ? "Searching your taste graph and building a cross-domain path..."
          : chat.data?.message ?? "Ask for a cross-domain trail and Nexus will explain the connection."}
      </div>
    </section>
  );
};
