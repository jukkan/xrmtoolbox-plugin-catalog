import { useState } from "react";
import { Link } from "react-router-dom";
import { plugins } from "@/data/plugins";
import type { Plugin } from "@/types/plugin";
import { formatDownloads } from "@/utils/pluginUtils";
import { PluginLogo } from "./media";

interface Option<T> { label: string; value: T }

const TOPICS: Option<RegExp>[] = [
  { label: "The data is a mess", value: /data|migration|import|export/i },
  { label: "Nobody knows what's in the solution", value: /solution|documentation|comparison/i },
  { label: "Someone has far too much access", value: /security/i },
  { label: "I need to build something new", value: /development|customization/i },
];
const ERAS: Option<"classic" | "fresh">[] = [
  { label: "Battle-tested classic", value: "classic" },
  { label: "Fresh off the press", value: "fresh" },
];
const TASTES: Option<"crowd" | "gem">[] = [
  { label: "Crowd favourite", value: "crowd" },
  { label: "Hidden gem", value: "gem" },
];

const yearOf = (p: Plugin) => new Date(p.mctools_firstreleasedate).getUTCFullYear();

function pick(topic: RegExp, era: "classic" | "fresh", taste: "crowd" | "gem"): Plugin | null {
  const byTopic = plugins.filter((p) => topic.test(p.mctools_categorieslist || ""));
  const inEra = (p: Plugin) => (era === "fresh" ? yearOf(p) === 2026 : yearOf(p) <= 2019);
  let pool = byTopic.filter(inEra);
  if (pool.length < 3) pool = byTopic;
  pool = [...pool].sort((a, b) => (b.mctools_totaldownloadcount || 0) - (a.mctools_totaldownloadcount || 0));
  return pool[taste === "crowd" ? 0 : Math.min(2, pool.length - 1)] ?? null;
}

const Choice = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button
    type="button"
    onClick={onClick}
    className="pointer-events-auto rounded-2xl bg-white/15 hover:bg-white/30 focus-visible:ring-2 ring-white px-5 py-3 md:py-4 text-left text-base md:text-xl font-semibold transition-colors"
  >
    {label}
  </button>
);

export function Quiz() {
  const [topic, setTopic] = useState<RegExp | null>(null);
  const [era, setEra] = useState<"classic" | "fresh" | null>(null);
  const [taste, setTaste] = useState<"crowd" | "gem" | null>(null);

  const reset = () => { setTopic(null); setEra(null); setTaste(null); };
  const step = topic === null ? 1 : era === null ? 2 : taste === null ? 3 : 4;
  const result = step === 4 && topic && era && taste ? pick(topic, era, taste) : null;

  return (
    <div data-wr-interactive className="grid gap-3 max-w-2xl">
      {step < 4 && <p className="text-sm font-bold uppercase tracking-widest text-white/70">Question {step} of 3</p>}
      {step === 1 && (<>
        <p className="text-2xl md:text-4xl font-black">It's Monday. What's on fire?</p>
        <div className="grid sm:grid-cols-2 gap-3">{TOPICS.map((o) => <Choice key={o.label} label={o.label} onClick={() => setTopic(o.value)} />)}</div>
      </>)}
      {step === 2 && (<>
        <p className="text-2xl md:text-4xl font-black">Pick your tool's vibe.</p>
        <div className="grid sm:grid-cols-2 gap-3">{ERAS.map((o) => <Choice key={o.label} label={o.label} onClick={() => setEra(o.value)} />)}</div>
      </>)}
      {step === 3 && (<>
        <p className="text-2xl md:text-4xl font-black">Last one: popular or undiscovered?</p>
        <div className="grid sm:grid-cols-2 gap-3">{TASTES.map((o) => <Choice key={o.label} label={o.label} onClick={() => setTaste(o.value)} />)}</div>
      </>)}
      {step === 4 && (
        <div className="wr-pop grid gap-4">
          <p className="text-sm font-bold uppercase tracking-widest text-white/70">Your plugin is</p>
          {result ? (
            <Link to={`/store/plugin/${encodeURIComponent(result.mctools_nugetid || result.mctools_pluginid)}`} className="pointer-events-auto flex items-center gap-4 rounded-3xl bg-black/25 hover:bg-black/35 p-4 md:p-5">
              <PluginLogo plugin={result} size={84} />
              <span className="min-w-0">
                <span className="block text-2xl md:text-4xl font-black">{result.mctools_name}</span>
                <span className="text-sm md:text-base text-white/80 line-clamp-2">{result.mctools_description}</span>
                <span className="block text-xs md:text-sm text-white/60 mt-1">{result.mctools_authors} · {formatDownloads(result.mctools_totaldownloadcount)} downloads · since {yearOf(result)}</span>
              </span>
            </Link>
          ) : <p>No match. Try again!</p>}
          <button type="button" onClick={reset} className="pointer-events-auto justify-self-start rounded-full bg-white/15 hover:bg-white/30 px-5 py-2 font-semibold">Take it again</button>
        </div>
      )}
    </div>
  );
}
