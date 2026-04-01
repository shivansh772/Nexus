export const ProfilePage = () => (
  <main className="mx-auto max-w-5xl px-4 py-10">
    <div className="rounded-[32px] border border-black/10 bg-panel p-8 shadow-float">
      <p className="text-sm uppercase tracking-[0.25em] text-muted">Public profile</p>
      <h1 className="mt-2 font-display text-5xl text-ink">Share taste badges, saved finds, and your discovery trail.</h1>
      <p className="mt-4 max-w-2xl text-muted">
        This page is set up for public profiles and can be backed by `/api/profile/:id` for shareable user pages.
      </p>
    </div>
  </main>
);
