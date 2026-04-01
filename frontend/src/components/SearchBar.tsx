import { Search } from "lucide-react";

type Props = {
  value: string;
  onChange: (value: string) => void;
};

export const SearchBar = ({ value, onChange }: Props) => (
  <label className="flex items-center gap-3 rounded-full border border-white/60 bg-white/85 px-5 py-4 shadow-float backdrop-blur">
    <Search size={18} className="text-ink/50" />
    <input
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Search across music, films, podcasts, news, and videos"
      className="w-full bg-transparent text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400"
    />
  </label>
);
