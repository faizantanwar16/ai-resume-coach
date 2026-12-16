import { useInView } from "../hooks/useInView";

interface ScoreBarProps {
  label: string;
  score: number;
  feedback?: string;
}

const ScoreBar = ({ label, score, feedback }: ScoreBarProps) => {
  const { ref, inView } = useInView<HTMLDivElement>(0.4);
  return (
    <div ref={ref}>
      <div className="mb-1 flex justify-between text-sm font-medium">
        <span>{label}</span>
        <span>{score}/100</span>
      </div>
      <div className="h-2 rounded-full bg-surface">
        <div
          className="h-2 rounded-full bg-accent"
          style={{
            width: inView ? `${score}%` : "0%",
            transition: "width 1.2s cubic-bezier(0.2, 0.7, 0.2, 1)",
          }}
        />
      </div>
      {feedback && <p className="mt-1.5 text-sm text-muted">{feedback}</p>}
    </div>
  );
};

export default ScoreBar;