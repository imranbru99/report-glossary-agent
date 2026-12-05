export function ReadingChart({
  title,
  description,
  points,
}: {
  title: string;
  description: string;
  points: { label: string; value: number }[];
}) {
  const max = Math.max(1, ...points.map((point) => point.value));
  return (
    <figure className="card">
      <figcaption>
        <h2 className="text-2xl">{title}</h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </figcaption>
      <div className="mt-4 grid gap-3" role="img" aria-label={title}>
        {points.map((point) => (
          <div key={point.label} className="grid grid-cols-[4.5rem_minmax(0,1fr)_2rem] items-center gap-3">
            <span className="text-xs text-muted">{point.label}</span>
            <div className="h-3 rounded-full bg-sheet">
              <div
                className="h-3 rounded-full bg-blue"
                style={{ width: `${Math.round((point.value / max) * 100)}%` }}
              />
            </div>
            <span className="text-right text-sm font-semibold">{point.value}</span>
          </div>
        ))}
      </div>
    </figure>
  );
}
