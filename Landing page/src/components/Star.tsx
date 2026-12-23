/** The Rabbana star from the app's Library card: overlapping petals around the word "Rabbanā". */
export function Star({ petals = 16, word = false, className }: { petals?: number; word?: boolean; className?: string }) {
  const step = 360 / petals;
  return (
    <svg viewBox="-100 -100 200 200" fill="none" className={className} aria-hidden="true">
      <g stroke="currentColor" strokeWidth={word ? 1.5 : 0.5}>
        {Array.from({ length: petals }, (_, i) => (
          <path key={i} d="M0 -96 Q30 -62 0 -34 Q-30 -62 0 -96Z" transform={`rotate(${i * step})`} />
        ))}
      </g>
      {word && (
        <text
          x="0"
          y="14"
          textAnchor="middle"
          fill="currentColor"
          fontSize="44"
          fontFamily="Amiri, serif"
          direction="rtl"
          lang="ar"
        >
          رَبَّنَا
        </text>
      )}
    </svg>
  );
}
