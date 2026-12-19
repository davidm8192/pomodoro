/** Letters stepped along an arc in whole pixels, with no rotation, so they stay on the grid. */
export default function ArcText({ text, className = "" }: { text: string; className?: string }) {
  const letters = [...text];
  const middle = (letters.length - 1) / 2;
  return (
    <span role="img" aria-label={text} className={`inline-flex ${className}`}>
      {letters.map((letter, i) => (
        <span
          key={i}
          aria-hidden
          style={{ transform: `translateY(calc(var(--u) * ${Math.round((i - middle) ** 2)}))` }}
        >
          {letter}
        </span>
      ))}
    </span>
  );
}
