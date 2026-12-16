import type { ReactNode } from "react";
import Reveal from "./Reveal";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  back?: ReactNode;
}

const PageHeader = ({ title, subtitle, action, back }: PageHeaderProps) => (
  <Reveal>
    <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-accent to-violet-600 px-7 py-9 text-white sm:px-10">
      <div className="drift absolute -right-10 -top-16 h-56 w-56 rounded-full bg-white/10" />
      <div className="drift-slow absolute -bottom-20 left-1/3 h-64 w-64 rounded-full bg-white/10" />
      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <div>
          {back && <div className="mb-3 text-sm text-white/80">{back}</div>}
          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{title}</h1>
          {subtitle && <p className="mt-2 max-w-xl text-white/80">{subtitle}</p>}
        </div>
        {action && <div className="flex flex-wrap items-center gap-3">{action}</div>}
      </div>
    </div>
  </Reveal>
);

export default PageHeader;