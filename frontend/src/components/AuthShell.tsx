import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import CountUp from "./CountUp";
import Reveal from "./Reveal";

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

const AuthShell = ({ title, subtitle, children }: AuthShellProps) => {
  const [go, setGo] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setGo(true), 300);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-white">
      <div className="drift absolute -left-24 top-10 h-72 w-72 rounded-full bg-indigo-300/40 blur-3xl" />
      <div className="drift-slow absolute -right-16 top-52 h-80 w-80 rounded-full bg-violet-300/40 blur-3xl" />

      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Link to="/" className="text-lg font-extrabold tracking-tight">
          Resume Coach
        </Link>
        <Link to="/" className="text-sm font-medium text-muted hover:text-ink">
          Back to home
        </Link>
      </header>

      <div className="relative z-10 mx-auto grid max-w-6xl items-center gap-16 px-5 pb-16 pt-6 lg:min-h-[calc(100vh-5rem)] lg:grid-cols-2">
        <div className="hidden lg:block">
          <h2 className="text-5xl font-extrabold leading-[1.05] tracking-tight">
            Your resume, rewritten for every job.
          </h2>
          <p className="mt-5 max-w-md text-lg text-muted">
            Paste a job description and your experience. Get a tailored resume, a match score,
            and the skills to add.
          </p>

          <div className="relative mt-10 max-w-sm">
            <div className="float rounded-3xl border border-line bg-white p-6 shadow-xl shadow-indigo-100">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-xs text-muted">Tailored for</p>
                  <p className="text-lg font-bold">Full Stack Developer</p>
                </div>
                <p className="text-3xl font-extrabold text-accent">
                  <CountUp to={92} start={go} />%
                </p>
              </div>

              <div className="mt-4 h-2 rounded-full bg-surface">
                <div
                  className="h-2 rounded-full bg-accent"
                  style={{
                    width: go ? "92%" : "0%",
                    transition: "width 1.6s cubic-bezier(0.2, 0.7, 0.2, 1)",
                  }}
                />
              </div>

              <div className="mt-5 flex min-h-8 flex-wrap gap-2">
                {go &&
                  ["React", "Node.js", "MongoDB", "REST API"].map((skill, i) => (
                    <span
                      key={skill}
                      className="pop rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent"
                      style={{ animationDelay: `${500 + i * 180}ms` }}
                    >
                      {skill}
                    </span>
                  ))}
              </div>
            </div>

            <div className="float-slow absolute -bottom-5 -right-8 rounded-2xl border border-line bg-white px-4 py-3 shadow-lg">
              <p className="text-xs text-muted">Bullet point</p>
              <p className="text-sm font-semibold text-green-700">Rewritten</p>
            </div>
          </div>
        </div>

        <Reveal className="w-full">
          <div className="mx-auto w-full max-w-md rounded-3xl border border-line bg-white p-8 shadow-xl shadow-indigo-100 sm:p-10">
            <h1 className="text-2xl font-extrabold tracking-tight">{title}</h1>
            <p className="mt-1 text-sm text-muted">{subtitle}</p>
            <div className="mt-8">{children}</div>
          </div>
        </Reveal>
      </div>
    </div>
  );
};

export default AuthShell;