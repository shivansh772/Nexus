type Props = {
  values: Record<string, number>;
  onChange: (key: string, value: number) => void;
};

export const OnboardingSliders = ({ values, onChange }: Props) => (
  <div className="grid gap-5 rounded-[28px] border border-black/10 bg-panel p-6 shadow-float">
    {Object.entries(values).map(([key, value]) => (
      <label key={key} className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="capitalize text-ink">{key}</span>
          <span className="text-sm text-muted">{Math.round(value * 100)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={value * 100}
          onChange={(event) => onChange(key, Number(event.target.value) / 100)}
          className="w-full accent-accent"
        />
      </label>
    ))}
  </div>
);
