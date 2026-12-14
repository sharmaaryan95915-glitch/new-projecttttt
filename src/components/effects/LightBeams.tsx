/** Diagonal streaks of light that sweep slowly across a dark section. */
export function LightBeams({ count = 5, className = '' }: { count?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="light-beam"
          style={{
            left: `${8 + i * (84 / Math.max(1, count - 1))}%`,
            animationDelay: `${i * 1.7}s`,
            animationDuration: `${9 + (i % 3) * 2.5}s`,
            opacity: 0.5 + (i % 2) * 0.3,
          }}
        />
      ))}
    </div>
  );
}
