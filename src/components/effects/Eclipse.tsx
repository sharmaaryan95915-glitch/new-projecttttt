/**
 * Glowing "eclipse" horizon: a dark planet rising from the bottom of the hero
 * with a luminous cyan/blue rim, slow rotating light and a spark that travels
 * along the rim. Pure CSS/SVG, GPU-friendly (transform/opacity only).
 */
export function Eclipse({ className = '' }: { className?: string }) {
  return (
    <div aria-hidden="true" className={`eclipse pointer-events-none ${className}`}>
      <div className="eclipse-haze" />
      <div className="eclipse-rays" />
      <div className="eclipse-planet" />
      <div className="eclipse-rim" />
      <svg className="eclipse-spark" viewBox="0 0 100 100">
        <defs>
          <linearGradient id="spark" x1="0" x2="1">
            <stop offset="0" stopColor="#2EC6EE" stopOpacity="0" />
            <stop offset="0.7" stopColor="#bff3ff" />
            <stop offset="1" stopColor="#ffffff" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="49.6" pathLength="100" />
        <circle className="eclipse-spark-2" cx="50" cy="50" r="49.6" pathLength="100" />
      </svg>
    </div>
  );
}
