import { useEffect, useState } from "react";

interface CountUpProps {
  to: number;
  start: boolean;
  duration?: number;
}

const CountUp = ({ to, start, duration = 1500 }: CountUpProps) => {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!start) return;
    let frame = 0;
    const startTime = performance.now();
    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(to * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [start, to, duration]);

  return <>{value}</>;
};

export default CountUp;