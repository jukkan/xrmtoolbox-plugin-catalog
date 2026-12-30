import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type { AuthorRecap, WrappedStats } from "@/utils/wrapped";
import { CARD_HEIGHT, CARD_WIDTH, type CardId } from "./cards";
import { formatDownloads } from "@/utils/pluginUtils";

const frame: CSSProperties = {
  width: CARD_WIDTH,
  height: CARD_HEIGHT,
  boxSizing: "border-box",
  padding: 56,
  display: "flex",
  flexDirection: "column",
  justifyContent: "space-between",
  color: "#fff",
  fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
  background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 45%, #0d9488 100%)",
  position: "relative",
  overflow: "hidden",
};

const eyebrow: CSSProperties = { fontSize: 22, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", opacity: 0.8 };
const footer: CSSProperties = { display: "flex", justifyContent: "space-between", fontSize: 22, opacity: 0.8, fontWeight: 600 };

const Footer = ({ year }: { year: number }) => (
  <div style={footer}>
    <span>XrmToolBox Plugin Catalog</span>
    <span>xrm.jukkan.com/{year}</span>
  </div>
);

function HeroCard({ stats }: { stats: WrappedStats }) {
  const max = Math.max(...stats.byYear.map((b) => b.count));
  return (
    <div style={frame}>
      <div>
        <div style={eyebrow}>XrmToolBox {stats.year} Wrapped</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 24, marginTop: 12 }}>
          <span style={{ fontSize: 200, fontWeight: 900, lineHeight: 1 }}>{stats.newCount}</span>
          <span style={{ fontSize: 44, fontWeight: 700, lineHeight: 1.15 }}>
            new plugins
            <br />
            in {stats.year}
          </span>
        </div>
        <div style={{ fontSize: 28, marginTop: 8, opacity: 0.9 }}>
          {stats.multipleOfPreviousYear.toFixed(1)}× the {stats.previousYearNew} released in {stats.year - 1}
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 12, height: 110 }}>
        {stats.byYear.map((b) => (
          <div key={b.year} style={{ flex: 1, textAlign: "center", fontSize: 16, fontWeight: 600 }}>
            <div
              style={{
                height: Math.max(6, (b.count / max) * 80),
                borderRadius: 4,
                background: b.year === stats.year ? "#fff" : "rgba(255,255,255,0.4)",
                marginBottom: 6,
              }}
            />
            {String(b.year).slice(2)}
          </div>
        ))}
      </div>
      <Footer year={stats.year} />
    </div>
  );
}

function FoundationsCard({ stats }: { stats: WrappedStats }) {
  const top = stats.foundations.plugins.slice(0, 4);
  return (
    <div style={frame}>
      <div>
        <div style={eyebrow}>XrmToolBox {stats.year} Wrapped</div>
        <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1, marginTop: 12 }}>The foundations still carry it</div>
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        {top.map((p) => (
          <div
            key={p.mctools_pluginid}
            style={{ display: "flex", justifyContent: "space-between", fontSize: 30, fontWeight: 600, borderBottom: "1px solid rgba(255,255,255,0.25)", paddingBottom: 8 }}
          >
            <span>{p.mctools_name}</span>
            <span style={{ opacity: 0.85 }}>
              since {new Date(p.mctools_firstreleasedate).getUTCFullYear()} · {formatDownloads(p.mctools_totaldownloadcount)}
            </span>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 26, opacity: 0.95 }}>
        {stats.foundations.stillShipping} plugins from 2016–2019 still shipped updates in {stats.year}.
      </div>
      <Footer year={stats.year} />
    </div>
  );
}

function NewVoicesCard({ stats }: { stats: WrappedStats }) {
  const openPct = Math.round((stats.openSourceNew / stats.newCount) * 100);
  return (
    <div style={frame}>
      <div>
        <div style={eyebrow}>XrmToolBox {stats.year} Wrapped</div>
        <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1, marginTop: 12 }}>New voices</div>
      </div>
      <div style={{ display: "flex", gap: 56 }}>
        {[
          { value: stats.newAuthors, label: "builders shipped a plugin" },
          { value: stats.firstTimeAuthors, label: "were first-timers" },
          { value: `${openPct}%`, label: "of new plugins are open source" },
        ].map(({ value, label }) => (
          <div key={label} style={{ flex: 1 }}>
            <div style={{ fontSize: 120, fontWeight: 900, lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: 26, fontWeight: 600, marginTop: 6, opacity: 0.9 }}>{label}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 26, opacity: 0.95 }}>
        A free, community-built way to build, package and share tools made all of this possible.
      </div>
      <Footer year={stats.year} />
    </div>
  );
}

export function WrappedCard({ id, stats }: { id: CardId; stats: WrappedStats }): ReactNode {
  if (id === "hero") return <HeroCard stats={stats} />;
  if (id === "foundations") return <FoundationsCard stats={stats} />;
  return <NewVoicesCard stats={stats} />;
}

export function MeCard({ recap, year }: { recap: AuthorRecap; year: number }) {
  return (
    <div style={frame}>
      <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
        {recap.avatar ? (
          <img src={recap.avatar} alt="" crossOrigin="anonymous" style={{ width: 150, height: 150, borderRadius: "50%", border: "6px solid rgba(255,255,255,0.4)", background: "#fff" }} />
        ) : (
          <div style={{ width: 150, height: 150, borderRadius: "50%", background: "rgba(255,255,255,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 72, fontWeight: 900 }}>
            {recap.author.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <div style={eyebrow}>XrmToolBox {year} Wrapped</div>
          <div style={{ fontSize: 56, fontWeight: 900, lineHeight: 1.1, marginTop: 8 }}>{recap.author}</div>
        </div>
      </div>
      <div style={{ display: "flex", gap: 56 }}>
        {[
          { value: recap.plugins.length, label: recap.plugins.length === 1 ? "plugin in the catalog" : "plugins in the catalog" },
          { value: formatDownloads(recap.downloads), label: "lifetime downloads" },
          { value: recap.firstYear, label: "building since" },
        ].map(({ value, label }) => (
          <div key={label} style={{ flex: 1 }}>
            <div style={{ fontSize: 100, fontWeight: 900, lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: 26, fontWeight: 600, marginTop: 6, opacity: 0.9 }}>{label}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 26, opacity: 0.95 }}>
        Most-loved: {recap.topPlugin.mctools_name}
        {recap.newInYear > 0 ? ` · ${recap.newInYear} new in ${year}` : ""}
      </div>
      <Footer year={year} />
    </div>
  );
}

/** Scales a fixed-size card down to the available width for on-page display. */
export function ScaledFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new ResizeObserver(() => setScale(el.clientWidth / CARD_WIDTH));
    observer.observe(el);
    setScale(el.clientWidth / CARD_WIDTH);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={ref} className="w-full overflow-hidden rounded-xl shadow-lg" style={{ height: CARD_HEIGHT * scale }}>
      <div style={{ width: CARD_WIDTH, height: CARD_HEIGHT, transform: `scale(${scale})`, transformOrigin: "top left" }}>
        {children}
      </div>
    </div>
  );
}

export function ScaledCard({ id, stats }: { id: CardId; stats: WrappedStats }) {
  return (
    <ScaledFrame>
      <WrappedCard id={id} stats={stats} />
    </ScaledFrame>
  );
}
