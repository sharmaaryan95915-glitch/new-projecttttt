/** Ampersand rendered in Inter — Archivo's wide "&" reads like "Ɛ" at display sizes. */
export function Amp({ className = '' }: { className?: string }) {
  return <span className={`font-sans font-extrabold ${className}`} style={{ fontStretch: '100%' }}>&amp;</span>;
}
