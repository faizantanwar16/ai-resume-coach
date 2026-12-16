import { useEffect, useState } from "react";
import CountUp from "./CountUp";

interface ScoreRingProps {
  score: number;
  size?: number;
  label?: string;
}

const ScoreRing = ({ score, size = 112, label }: ScoreRingProps) => {
  const [go, setGo] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setGo(true), 150);
    return () => clearTimeout(timer);
  }, []);

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score));

  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" strokeWidth="9" className="stroke-line" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth="9"
          strokeLinecap="round"
          className="stroke-accent"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: go ? circumference * (1 - clamped / 100) : circumference,
            transition: "stroke-dashoffset 1.4s cubic-bezier(0.2, 0.7, 0.2, 1)",
          }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-extrabold">
          <CountUp to={clamped} start={go} />
        </span>
        {label && <span className="text-[10px] text-muted">{label}</span>}
      </div>
    </div>
  );
};

export default ScoreRing;