import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const data = [
  { week: "W1", curiosity: 42, depth: 58, experimentation: 36 },
  { week: "W2", curiosity: 51, depth: 61, experimentation: 44 },
  { week: "W3", curiosity: 55, depth: 63, experimentation: 49 },
  { week: "W4", curiosity: 64, depth: 68, experimentation: 57 }
];

export const TasteTimeline = () => (
  <section className="rounded-[32px] border border-white/60 bg-panel p-5 shadow-float">
    <p className="text-sm uppercase tracking-[0.25em] text-ink/50">Analytics</p>
    <h2 className="mt-1 font-display text-3xl text-ink">Taste evolution</h2>
    <div className="mt-4 h-72">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="curiosity" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#d94841" stopOpacity={0.6} />
              <stop offset="100%" stopColor="#d94841" stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
          <XAxis dataKey="week" />
          <YAxis />
          <Tooltip />
          <Area type="monotone" dataKey="curiosity" stroke="#d94841" fill="url(#curiosity)" />
          <Area type="monotone" dataKey="depth" stroke="#1d4ed8" fillOpacity={0} />
          <Area type="monotone" dataKey="experimentation" stroke="#059669" fillOpacity={0} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  </section>
);
