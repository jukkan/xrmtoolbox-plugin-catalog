import { useEffect, useState, type CSSProperties } from "react";
import type { Plugin } from "@/types/plugin";

function Tile({ src, label, size, className = "", style }: { src?: string | null; label: string; size: number; className?: string; style?: CSSProperties }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  return (
    <div
      className={`shrink-0 overflow-hidden flex items-center justify-center bg-white/95 text-slate-700 font-black shadow-lg ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.45, ...style }}
    >
      {src && !failed ? (
        <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className="w-full h-full object-contain" onError={() => setFailed(true)} />
      ) : (
        label.trim().charAt(0).toUpperCase()
      )}
    </div>
  );
}

export const PluginLogo = ({ plugin, size, className = "rounded-2xl", style }: { plugin: Plugin; size: number; className?: string; style?: CSSProperties }) => (
  <Tile src={plugin.mctools_logourl} label={plugin.mctools_name} size={size} className={className} style={style} />
);

export const Avatar = ({ src, name, size }: { src?: string | null; name: string; size: number }) => (
  <Tile src={src} label={name} size={size} className="rounded-full ring-4 ring-white/30" />
);

/** Logos floating in the background; positions are deterministic so slides don't jump on re-render. */
export function LogoMosaic({ plugins, count = 28, opacity = 0.28 }: { plugins: Plugin[]; count?: number; opacity?: number }) {
  const items = plugins.slice(0, count);
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ opacity }} aria-hidden>
      {items.map((p, i) => {
        const cols = 7;
        const row = Math.floor(i / cols);
        const left = ((i % cols) + (row % 2) * 0.5) * (100 / cols) + 2;
        const top = row * 24 + (i % 3) * 3 - 4;
        const size = 56 + ((i * 37) % 5) * 14;
        return (
          <div
            key={p.mctools_pluginid}
            className="absolute wr-drift"
            style={{ left: `${left}%`, top: `${top}%`, ["--r" as string]: `${(i % 2 ? 1 : -1) * (4 + (i % 4))}deg`, ["--dx" as string]: `${(i % 5) * 4 - 8}px`, ["--dur" as string]: `${10 + (i % 6) * 2}s` }}
          >
            <PluginLogo plugin={p} size={size} />
          </div>
        );
      })}
    </div>
  );
}
