import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";

const AppLayout = () => {
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initial = user?.name?.trim().charAt(0).toUpperCase() ?? "?";

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive ? "bg-accent-soft text-accent" : "text-muted hover:text-ink"
    }`;

  return (
    <div className="min-h-screen bg-surface">
      <header className="sticky top-0 z-30 border-b border-line/70 bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-5 py-3">
          <div className="flex flex-wrap items-center gap-x-1 gap-y-1">
            <span className="mr-4 text-lg font-extrabold tracking-tight">Resume Coach</span>
            <nav className="flex flex-wrap items-center gap-1">
              <NavLink to="/dashboard" className={linkClass}>
                My resumes
              </NavLink>
              <NavLink to="/builder" className={linkClass}>
                New resume
              </NavLink>
              <NavLink to="/bullet-rewriter" className={linkClass}>
                Bullet rewriter
              </NavLink>
              <NavLink to="/profile" className={linkClass}>
                Profile
              </NavLink>
            </nav>
          </div>
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
              {initial}
            </span>
            <span className="hidden text-sm font-medium sm:inline">{user?.name}</span>
            <button
              onClick={handleLogout}
              className="text-sm font-medium text-muted hover:text-accent"
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-5 py-8">
        <Outlet />
      </main>
    </div>
  );
};

export default AppLayout;