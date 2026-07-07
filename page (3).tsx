const SEGMENTS = 10;

export function ConfidenceMeter({ confidence }: { confidence: number }) {
  const filled = Math.round((confidence / 100) * SEGMENTS);
  const color = confidence >= 70 ? "bg-amber" : confidence >= 40 ? "bg-cyan" : "bg-danger";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-display uppercase tracking-wider text-text-muted">
          Confidence
        </span>
        <span className="font-display text-lg text-text-primary">{confidence}%</span>
      </div>
      <div className="flex gap-1" role="meter" aria-valuenow={confidence} aria-valuemin={0} aria-valuemax={100}>
        {Array.from({ length: SEGMENTS }).map((_, i) => (
          <span
            key={i}
            className={`h-2.5 flex-1 rounded-sm transition-colors duration-300 ${
              i < filled ? color : "bg-surface-raised"
            }`}
            style={{ transitionDelay: `${i * 25}ms` }}
          />
        ))}
      </div>
    </div>
  );
}
