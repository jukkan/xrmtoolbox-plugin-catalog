const COLORS = ["#fde047", "#f472b6", "#60a5fa", "#34d399", "#fb923c", "#ffffff", "#c084fc"];

/** Deterministic confetti so renders are stable; hidden under prefers-reduced-motion via CSS. */
export function Confetti({ count = 46 }: { count?: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="wr-confetti"
          style={{
            left: `${(i * 37) % 100}%`,
            background: COLORS[i % COLORS.length],
            borderRadius: i % 3 === 0 ? "50%" : 2,
            width: 8 + (i % 4) * 3,
            height: i % 3 === 0 ? 8 + (i % 4) * 3 : 14 + (i % 3) * 5,
            ["--dur" as string]: `${5 + (i % 7)}s`,
            ["--delay" as string]: `${(i % 11) * 0.45}s`,
            ["--sway" as string]: `${(i % 2 ? 1 : -1) * (20 + (i % 5) * 18)}px`,
            ["--spin" as string]: `${(i % 2 ? 1 : -1) * (360 + (i % 4) * 240)}deg`,
          }}
        />
      ))}
    </div>
  );
}
