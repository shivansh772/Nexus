import { Routes, Route, NavLink } from "react-router-dom";
import { ThemeToggle } from "./components/ThemeToggle";
import { DashboardPage } from "./pages/DashboardPage";
import { OnboardingPage } from "./pages/OnboardingPage";
import { ProfilePage } from "./pages/ProfilePage";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-sm font-semibold ${isActive ? "bg-ink text-canvas" : "text-ink/70"}`;

export default function App() {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-50 border-b border-black/5 bg-canvas/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <NavLink to="/" className="font-display text-3xl text-ink">
              Nexus
            </NavLink>
            <div className="hidden rounded-full border border-black/10 bg-white/70 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink/55 sm:block">
              Demo mode ready
            </div>
          </div>
          <nav className="flex items-center gap-2 rounded-full border border-white/60 bg-white/70 p-1">
            <NavLink to="/" className={linkClass}>
              Feed
            </NavLink>
            <NavLink to="/onboarding" className={linkClass}>
              Onboarding
            </NavLink>
            <NavLink to="/profile" className={linkClass}>
              Profile
            </NavLink>
          </nav>
          <ThemeToggle />
        </div>
      </header>

      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Routes>
    </div>
  );
}
