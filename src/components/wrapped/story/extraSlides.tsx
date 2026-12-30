import { Link } from "react-router-dom";
import type { Plugin } from "@/types/plugin";
import type { WrappedStats } from "@/utils/wrapped";
import { formatDownloads } from "@/utils/pluginUtils";
import { delay } from "./delay";
import { Finder } from "./Finder";
import { Avatar, PluginLogo } from "./media";
import { Big, Body, Kicker, Stack } from "./primitives";
import { Quiz } from "./Quiz";
import type { Slide } from "./types";

const pluginLink = (p: Pick<Plugin, "mctools_nugetid" | "mctools_pluginid">) =>
  `/store/plugin/${encodeURIComponent(p.mctools_nugetid || p.mctools_pluginid)}`;

const longDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });

const WORD_COLORS = ["bg-white text-indigo-900", "bg-pink-300 text-pink-950", "bg-amber-200 text-amber-950", "bg-sky-200 text-sky-950", "bg-emerald-200 text-emerald-950"];
const DAY_NAMES: Record<string, string> = { Sun: "Sunday", Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday" };

export function getExtraSlides(s: WrappedStats): Record<string, Slide> {
  const y = s.year;
  const maxDay = Math.max(...s.weekdays.map((d) => d.count));
  const topDay = s.weekdays.find((d) => d.count === maxDay)!;
  const weekendPct = Math.round(s.weekendShare * 100);
  const updatedPct = Math.round((s.updatedAfterRelease / s.newCount) * 100);
  const maxWord = s.nameWords[0]?.count ?? 1;
  const bigDay = s.busiestDay;

  return {
    day: {
      id: "day",
      background: "linear-gradient(135deg,#831843,#be185d 50%,#f97316)",
      content: (
        <Stack>
          <Kicker>The day to remember</Kicker>
          <Big className="text-5xl md:text-8xl">{longDate(bigDay.date)}.</Big>
          <Body d={0.4}>{bigDay.plugins.length} new plugins landed on this one day. The busiest day of {y} for the community.</Body>
          <div className="flex flex-wrap gap-3 md:gap-4 mt-1">
            {bigDay.plugins.slice(0, 12).map((p, i) => (
              <Link key={p.mctools_pluginid} to={pluginLink(p)} className="wr-pop pointer-events-auto flex flex-col items-center gap-1 w-20 md:w-24 text-center" style={delay(0.5 + i * 0.07)}>
                <PluginLogo plugin={p} size={64} />
                <span className="text-[11px] md:text-xs leading-tight font-semibold line-clamp-2">{p.mctools_name}</span>
              </Link>
            ))}
          </div>
        </Stack>
      ),
    },
    words: {
      id: "words",
      background: "linear-gradient(135deg,#312e81,#4f46e5 50%,#0ea5e9)",
      content: (
        <Stack>
          <Kicker>What did we call them?</Kicker>
          <Big className="text-4xl md:text-7xl">The words of {y}</Big>
          <div className="flex flex-wrap items-center gap-2 md:gap-3">
            {s.nameWords.map((w, i) => (
              <span key={w.word} className="wr-pop inline-block" style={{ animationDelay: `${0.3 + i * 0.05}s` }}>
                <span
                  className={`wr-float inline-block rounded-full px-4 py-1.5 font-black capitalize ${WORD_COLORS[i % WORD_COLORS.length]}`}
                  style={{ fontSize: `${16 + (w.count / maxWord) * 30}px`, animationDelay: `${i * 0.3}s`, ["--dur" as string]: `${4 + (i % 5)}s` }}
                >
                  {w.word}
                </span>
              </span>
            ))}
          </div>
          <Body d={1.3}>Most used words in new plugin names. "{s.nameWords[0]?.word}" appears in {s.nameWords[0]?.count} of them.</Body>
        </Stack>
      ),
    },
    rhythm: {
      id: "rhythm",
      background: "linear-gradient(160deg,#134e4a,#0f766e 55%,#22c55e)",
      content: (
        <Stack>
          <Kicker>When builders built</Kicker>
          <Big className="text-4xl md:text-7xl">{DAY_NAMES[topDay.day]} was the favourite release day.</Big>
          <div className="flex items-end gap-2 md:gap-4 h-36 md:h-52">
            {s.weekdays.map((d, i) => (
              <div key={d.day} className="flex-1 flex flex-col items-center justify-end h-full">
                <span className="text-xs md:text-sm font-bold mb-1">{d.count}</span>
                <div className={`wr-grow w-full rounded-t-lg ${d.day === topDay.day ? "bg-white" : "bg-white/35"}`} style={{ height: `${Math.max(4, (d.count / maxDay) * 100)}%`, animationDelay: `${0.3 + i * 0.07}s` }} />
                <span className="text-xs md:text-sm mt-2 text-white/80">{d.day}</span>
              </div>
            ))}
          </div>
          <Body d={1}>{weekendPct}% shipped on a weekend, and {updatedPct}% have already been updated since their first release. These are not one-and-done projects.</Body>
        </Stack>
      ),
    },
    quiz: {
      id: "quiz",
      background: "linear-gradient(135deg,#7c3aed,#c026d3 55%,#f43f5e)",
      content: (
        <Stack>
          <Kicker>Quick quiz</Kicker>
          <Big className="text-4xl md:text-7xl">Which plugin are you?</Big>
          <Quiz />
        </Stack>
      ),
    },
    spotlight: {
      id: "spotlight",
      background: "linear-gradient(135deg,#9a3412,#ea580c 55%,#facc15)",
      content: (
        <Stack>
          <Kicker>Builders of the year</Kicker>
          <Big className="text-4xl md:text-7xl">Most new plugins in {y}</Big>
          <div className="grid gap-2.5 md:gap-3">
            {s.spotlight.map((a, i) => (
              <div key={a.author} className="wr-rise flex items-center gap-3 md:gap-4 rounded-2xl bg-black/25 px-3 md:px-4 py-2.5" style={delay(0.4 + i * 0.12)}>
                <span className="text-2xl md:text-4xl font-black w-7 md:w-10 text-white/60">{i + 1}</span>
                <Avatar src={a.avatar} name={a.author} size={48} />
                <span className="flex-1 min-w-0">
                  <span className="block font-bold text-base md:text-xl truncate">{a.author}</span>
                  <span className="flex -space-x-2 mt-1">
                    {a.plugins.slice(0, 8).map((p) => <PluginLogo key={p.mctools_pluginid} plugin={p} size={24} className="rounded-md ring-2 ring-black/30" />)}
                  </span>
                </span>
                <span className="text-2xl md:text-4xl font-black tabular-nums">{a.count}</span>
              </div>
            ))}
          </div>
        </Stack>
      ),
    },
    timeline: {
      id: "timeline",
      background: "linear-gradient(160deg,#1c1917,#44403c 60%,#a16207)",
      content: (
        <Stack>
          <Kicker>Hall of fame</Kicker>
          <Big className="text-4xl md:text-7xl">Still shipping since the very beginning.</Big>
          <div className="relative pl-6 grid gap-2">
            <div className="absolute left-1.5 top-2 bottom-2 w-0.5 bg-white/30" />
            {s.foundations.plugins.length > 0 && s.hallOfFame.map((p, i) => (
              <Link key={p.mctools_pluginid} to={pluginLink(p)} className="wr-rise pointer-events-auto relative flex items-center gap-3 rounded-xl bg-white/10 hover:bg-white/20 px-3 py-2" style={delay(0.4 + i * 0.1)}>
                <span className="absolute -left-[22px] w-3 h-3 rounded-full bg-amber-300" />
                <span className="text-amber-300 font-bold text-sm w-20 shrink-0">{new Date(p.mctools_firstreleasedate).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })}</span>
                <PluginLogo plugin={p} size={32} className="rounded-lg" />
                <span className="font-semibold truncate">{p.mctools_name}</span>
              </Link>
            ))}
          </div>
        </Stack>
      ),
    },
    pillars: {
      id: "pillars",
      background: "linear-gradient(135deg,#0f172a,#1e40af 60%,#06b6d4)",
      content: (
        <Stack>
          <Kicker>The pillars</Kicker>
          <Big className="text-4xl md:text-7xl">Builders the whole community leans on.</Big>
          <div className="grid sm:grid-cols-3 gap-3 md:gap-5">
            {s.pillars.map((a, i) => (
              <div key={a.author} className="wr-rise rounded-3xl bg-white/10 p-4 md:p-5 flex sm:flex-col items-center sm:text-center gap-3" style={delay(0.4 + i * 0.15)}>
                <Avatar src={a.avatar} name={a.author} size={72} />
                <div className="min-w-0">
                  <div className="font-black text-lg md:text-xl leading-tight">{a.author}</div>
                  <div className="text-cyan-200 font-bold">{formatDownloads(a.downloads)} downloads</div>
                  <div className="text-xs md:text-sm text-white/70">{a.plugins} plugin{a.plugins > 1 ? "s" : ""} in the catalog</div>
                </div>
              </div>
            ))}
          </div>
          <Body d={1}>Lifetime downloads across all of their plugins.</Body>
        </Stack>
      ),
    },
    finder: {
      id: "finder",
      background: "linear-gradient(135deg,#047857,#0d9488 55%,#0284c7)",
      content: (
        <Stack>
          <Kicker>Your turn</Kicker>
          <Big className="text-4xl md:text-7xl">Find yourself in the catalog.</Big>
          <Finder />
        </Stack>
      ),
    },
  };
}
