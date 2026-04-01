import { useState } from "react";
import { api } from "../lib/api";
import { OnboardingSliders } from "../components/OnboardingSliders";

const initialState = {
  novelty: 0.6,
  depth: 0.5,
  energy: 0.5,
  introspection: 0.5,
  mainstream: 0.4,
  experimentation: 0.7
};

export const OnboardingPage = () => {
  const [values, setValues] = useState(initialState);

  const onSave = async () => {
    await api("/me/taste", { method: "PATCH", body: JSON.stringify(values) });
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="mb-6">
        <p className="text-sm uppercase tracking-[0.25em] text-muted">Taste onboarding</p>
        <h1 className="mt-2 font-display text-5xl text-ink">Shape your discovery DNA.</h1>
      </div>
      <OnboardingSliders values={values} onChange={(key, value) => setValues((current) => ({ ...current, [key]: value }))} />
      <button type="button" onClick={() => void onSave()} className="mt-6 rounded-full bg-accent px-5 py-3 font-semibold text-white">
        Save taste profile
      </button>
    </main>
  );
};
