export function ScoreRing({ score }: { score: number }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  const progress = Math.min(100, Math.max(0, score));
  const offset = c - (progress / 100) * c;

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={140} height={140} className="-rotate-90" aria-hidden>
        <circle cx={70} cy={70} r={r} fill="none" stroke="#e5e7eb" strokeWidth={10} />
        <circle
          cx={70}
          cy={70}
          r={r}
          fill="none"
          stroke="#534AB7"
          strokeWidth={10}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-[stroke-dashoffset] duration-1000 ease-out"
        />
      </svg>
      <span className="pointer-events-none absolute text-3xl font-bold tabular-nums text-neutral-900">
        {score}%
      </span>
    </div>
  );
}
