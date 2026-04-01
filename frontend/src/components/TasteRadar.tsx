import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts";

type Props = {
  values: Record<string, number>;
};

export const TasteRadar = ({ values }: Props) => {
  const data = Object.entries(values).map(([dimension, score]) => ({
    dimension,
    score: Math.round(score * 100)
  }));

  return (
    <div className="rounded-[32px] border border-white/60 bg-panel p-5 shadow-float">
      <p className="text-sm uppercase tracking-[0.25em] text-ink/50">Taste DNA</p>
      <h2 className="mt-1 font-display text-3xl text-ink">Preference map</h2>
      <div className="mt-4 h-72">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data}>
            <PolarGrid />
            <PolarAngleAxis dataKey="dimension" tick={{ fill: "currentColor", fontSize: 12 }} />
            <PolarRadiusAxis tick={false} axisLine={false} />
            <Radar dataKey="score" stroke="#f26522" fill="#f26522" fillOpacity={0.32} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
