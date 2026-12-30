import { delay } from "./delay";

const W = 840;
const H = 240;
const PAD = 24;

/** Animated line chart of new plugins per year, drawn left to right. */
export function GrowthLine({ data }: { data: { year: number; count: number }[] }) {
  const max = Math.max(...data.map((d) => d.count), 1);
  const pts = data.map((d, i) => ({
    x: PAD + (i / Math.max(1, data.length - 1)) * (W - PAD * 2),
    y: H - PAD - (d.count / max) * (H - PAD * 2),
    ...d,
  }));
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ");
  const area = `${line} L${pts[pts.length - 1].x} ${H - PAD} L${pts[0].x} ${H - PAD} Z`;
  const last = pts[pts.length - 1];
  const first = pts[0];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-40 md:h-52 overflow-visible" preserveAspectRatio="xMinYMid meet" role="img" aria-label={`New plugins per year, rising to ${last.count} in ${last.year}`}>
      <defs>
        <linearGradient id="wr-growth-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.4" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <line x1={PAD} x2={W - PAD} y1={H - PAD} y2={H - PAD} stroke="#fff" strokeOpacity="0.25" />
      <path d={area} fill="url(#wr-growth-fill)" className="wr-rise" style={delay(1.6)} />
      <path d={line} pathLength={1} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="wr-draw" style={{ ["--delay" as string]: "0.5s", ["--dur" as string]: "2.2s" }} />
      <g className="wr-pop" style={delay(2.5)}>
        <circle cx={last.x} cy={last.y} r="9" fill="#fde047" className="wr-ping" />
        <circle cx={last.x} cy={last.y} r="9" fill="#fde047" stroke="#fff" strokeWidth="3" />
        <text x={last.x} y={last.y - 18} textAnchor="end" fill="#fff" fontSize="22" fontWeight="900">{last.count}</text>
      </g>
      <text x={first.x} y={H - 4} fill="#fff" fillOpacity="0.7" fontSize="14">{first.year}</text>
      <text x={last.x} y={H - 4} textAnchor="end" fill="#fff" fillOpacity="0.7" fontSize="14">{last.year}</text>
    </svg>
  );
}
