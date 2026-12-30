import { Avatar } from "./media";
import { delay } from "./delay";

const HEART = "M50 88 C8 58 -2 30 16 13 C31 -1 46 6 50 19 C54 6 69 -1 84 13 C102 30 92 58 50 88 Z";

interface Person { author: string; avatar: string | null }

/** A big beating heart with a network of builders connected to it. */
export function CommunityHeart({ people }: { people: Person[] }) {
  const unique = [...new Map(people.map((p) => [p.author, p])).values()];
  const nodes = unique.slice(0, 22).map((p, i, all) => {
    const ring = i % 2 === 0 ? 0 : 1;
    const angle = (i / all.length) * Math.PI * 2 - Math.PI / 2 + ring * 0.12;
    const r = ring ? 46 : 33;
    return { ...p, x: 50 + Math.cos(angle) * r, y: 50 + Math.sin(angle) * r * 0.92 };
  });
  const links = nodes.flatMap((n, i) => [[n, { x: 50, y: 46 }], [n, nodes[(i + 2) % nodes.length]]] as const);

  return (
    <div className="absolute inset-0 pointer-events-none" aria-hidden>
      <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full" preserveAspectRatio="xMidYMid meet">
        {links.map(([a, b], i) => (
          <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y} pathLength={1} stroke="#fff" strokeOpacity={i % 2 ? 0.18 : 0.35} strokeWidth="0.25" className="wr-draw" style={{ ["--delay" as string]: `${0.6 + (i % 22) * 0.06}s`, ["--dur" as string]: "1.2s" }} />
        ))}
        <g transform="translate(15 14) scale(.7)">
          <g className="wr-beat">
            <path d={HEART} fill="#f43f5e" stroke="#fff" strokeOpacity=".5" strokeWidth="1.2" style={{ filter: "drop-shadow(0 0 6px rgba(244,63,94,.8))" }} />
          </g>
        </g>
      </svg>
      {nodes.map((n, i) => (
        <div key={n.author} className="absolute wr-pop" style={{ left: `${n.x}%`, top: `${n.y}%`, transform: "translate(-50%,-50%)", ...delay(0.8 + i * 0.07) }}>
          <div className="wr-float" style={{ ["--dur" as string]: `${4 + (i % 4)}s`, animationDelay: `${i * 0.2}s` }}>
            <Avatar src={n.avatar} name={n.author} size={i % 3 === 0 ? 44 : 34} />
          </div>
        </div>
      ))}
    </div>
  );
}
