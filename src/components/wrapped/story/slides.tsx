import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import type { Plugin } from "@/types/plugin";
import type { WrappedStats } from "@/utils/wrapped";
import { formatDownloads } from "@/utils/pluginUtils";
import { CARD_IDS } from "../cards";
import { ScaledCard } from "../WrappedCards";
import { Avatar, LogoMosaic, PluginLogo } from "./media";
import { CommunityHeart } from "./CommunityHeart";
import { Confetti } from "./Confetti";
import { GrowthLine } from "./GrowthLine";
import { getExtraSlides } from "./extraSlides";
import { Num } from "./Num";
import type { Slide } from "./types";
import { delay } from "./delay";
import { Big, Body, Kicker, Stack } from "./primitives";

const CREATOR_PHOTO = "/wrapped/tanguy-touzard.jpg";


const pluginLink = (p: Pick<Plugin, "mctools_nugetid" | "mctools_pluginid">) =>
  `/store/plugin/${encodeURIComponent(p.mctools_nugetid || p.mctools_pluginid)}`;

export function getSlides(s: WrappedStats): Slide[] {
  const x = getExtraSlides(s);
  const y = s.year;
  const openPct = Math.round((s.openSourceNew / s.newCount) * 100);
  const maxYear = Math.max(...s.byYear.map((b) => b.count));
  const maxMonth = Math.max(...s.byMonth.map((b) => b.count));
  const ringLen = 2 * Math.PI * 90;
  const asOf = new Date(s.asOf).toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  const builders = s.newcomerBuilders.slice(0, 28);

  const base: Slide[] = [
    {
      id: "intro",
      background: "linear-gradient(135deg,#1e1b4b,#4338ca 45%,#db2777)",
      content: (
        <>
          <LogoMosaic plugins={s.newcomers} count={35} opacity={0.35} />
          <Confetti />
          <Stack>
            <Kicker>XrmToolBox · Plugin Catalog</Kicker>
            <Big className="text-6xl md:text-9xl">{y}<br />Wrapped</Big>
            <Body>The community's year in plugins: who built what, what kept the lights on, and what a free framework makes possible.</Body>
            <p className="wr-rise text-white/60 text-sm" style={delay(0.8)}>Tap or press → to begin · data through {asOf}</p>
          </Stack>
        </>
      ),
    },
    {
      id: "count",
      background: "linear-gradient(135deg,#0f766e,#0891b2 50%,#2563eb)",
      content: (
        <>
          <LogoMosaic plugins={s.newcomers.slice(35)} count={28} opacity={0.3} />
          <Stack>
            <Kicker>This year the community shipped</Kicker>
            <div className="text-[9rem] md:text-[17rem] font-black leading-none tabular-nums"><Num to={s.newCount} /></div>
            <Big className="text-4xl md:text-6xl">brand-new plugins.</Big>
            <Body d={0.7}>That's roughly one every {Math.max(1, Math.round(365 / s.newCount * 10) / 10)} days.</Body>
          </Stack>
        </>
      ),
    },
    {
      id: "years",
      background: "linear-gradient(160deg,#0b1020,#1e3a8a)",
      content: (
        <Stack>
          <Kicker>Compared with every year before</Kicker>
          <Big className="text-5xl md:text-8xl">{s.multipleOfPreviousYear.toFixed(1)}× <span className="text-white/60 text-3xl md:text-5xl">{y - 1}</span></Big>
          <div className="flex items-end gap-1.5 md:gap-3 h-52 md:h-72 mt-2">
            {s.byYear.map((b, i) => (
              <div key={b.year} className="flex-1 flex flex-col items-center justify-end h-full">
                <span className="text-xs md:text-sm font-bold mb-1 wr-rise" style={delay(0.8 + i * 0.06)}>{b.count}</span>
                <div
                  className={`wr-grow w-full rounded-t-lg ${b.year === y ? "bg-gradient-to-t from-pink-500 to-amber-300" : "bg-white/25"}`}
                  style={{ height: `${(b.count / maxYear) * 100}%`, animationDelay: `${0.3 + i * 0.07}s` }}
                />
                <span className="text-xs md:text-sm mt-2 text-white/70">'{String(b.year).slice(2)}</span>
              </div>
            ))}
          </div>
          <Body d={1.2}>New plugins by first release. {y} beats 2016–2018 put together.</Body>
        </Stack>
      ),
    },
    {
      id: "months",
      background: "linear-gradient(160deg,#7c2d12,#ea580c 55%,#f59e0b)",
      content: (
        <Stack>
          <Kicker>When it happened</Kicker>
          <Big className="text-5xl md:text-8xl">{s.peakMonth.month} was<br />the peak.</Big>
          <div className="flex items-end gap-1.5 md:gap-3 h-40 md:h-56">
            {s.byMonth.map((m, i) => (
              <div key={m.month} className="flex-1 flex flex-col items-center justify-end h-full">
                <div
                  className={`wr-grow w-full rounded-t-lg ${m.month === s.peakMonth.month ? "bg-white" : "bg-white/35"}`}
                  style={{ height: `${Math.max(3, (m.count / maxMonth) * 100)}%`, animationDelay: `${0.3 + i * 0.06}s` }}
                />
                <span className="text-[10px] md:text-sm mt-2 text-white/80">{m.month}</span>
              </div>
            ))}
          </div>
          <Body d={1}>{s.peakMonth.count} plugins landed in {s.peakMonth.month} alone.</Body>
        </Stack>
      ),
    },
    {
      id: "why",
      background: "linear-gradient(135deg,#312e81,#7e22ce 55%,#c026d3)",
      content: (
        <Stack>
          <p className="wr-rise inline-block self-start rounded-full bg-white/15 px-4 py-1.5 text-xs md:text-sm font-bold uppercase tracking-widest">Editorial opinion · not measured from the data</p>
          <Big className="text-5xl md:text-8xl">So… why the jump?</Big>
          <GrowthLine data={s.byYear} />
          <Body d={0.5}>Our best guess: AI coding agents. A script that lived on one laptop can now become a packaged, shareable plugin in an afternoon. The catalog doesn't record how a plugin was built, so that's an informed guess, not a finding.</Body>
          <Body d={0.9}>What the data does say: writing a plugin got cheap. Earning users didn't. The median {y} newcomer has <strong>{s.medianNewcomerDownloads}</strong> downloads.</Body>
        </Stack>
      ),
    },
    {
      id: "class",
      background: "linear-gradient(135deg,#065f46,#059669 50%,#84cc16)",
      content: (
        <Stack>
          <Kicker>Class of {y}</Kicker>
          <Big className="text-4xl md:text-7xl">The newcomers people actually installed.</Big>
          <div className="grid gap-2.5 md:gap-3 mt-1">
            {s.topNewcomers.slice(0, 5).map((p, i) => (
              <Link
                key={p.mctools_pluginid}
                to={pluginLink(p)}
                className="wr-rise pointer-events-auto flex items-center gap-4 rounded-2xl bg-black/25 backdrop-blur px-4 py-2.5 md:py-3 hover:bg-black/35"
                style={delay(0.4 + i * 0.12)}
              >
                <span className="text-2xl md:text-4xl font-black w-8 md:w-12 text-white/60">{i + 1}</span>
                <PluginLogo plugin={p} size={52} className="rounded-xl" />
                <span className="flex-1 min-w-0">
                  <span className="block font-bold text-base md:text-xl truncate">{p.mctools_name}</span>
                  <span className="block text-xs md:text-sm text-white/70 truncate">{p.mctools_authors}</span>
                </span>
                <span className="font-black text-lg md:text-2xl tabular-nums">{formatDownloads(p.mctools_totaldownloadcount)}</span>
              </Link>
            ))}
          </div>
          <p className="text-xs text-white/60 wr-rise" style={delay(1.2)}>Lifetime downloads, plugins first released in {y}.</p>
        </Stack>
      ),
    },
    {
      id: "voices",
      background: "linear-gradient(135deg,#be123c,#e11d48 45%,#f97316)",
      content: (
        <Stack>
          <Kicker>New voices</Kicker>
          <div className="text-8xl md:text-[11rem] font-black leading-none tabular-nums"><Num to={s.firstTimeAuthors} /></div>
          <Big className="text-3xl md:text-6xl">people published their first-ever plugin.</Big>
          <div className="flex flex-wrap gap-2 md:gap-3 mt-1">
            {builders.map((b, i) => (
              <div key={b.author} className="wr-pop" style={delay(0.5 + i * 0.04)} title={b.author}>
                <Avatar src={b.avatar} name={b.author} size={52} />
              </div>
            ))}
          </div>
          <Body d={1.4}>{s.newAuthors} builders shipped something new in {y}.{s.prolificNewcomers[0] && <> Busiest newcomer: <strong>{s.prolificNewcomers[0].author}</strong> with {s.prolificNewcomers[0].count}.</>}</Body>
        </Stack>
      ),
    },
    {
      id: "open",
      background: "linear-gradient(135deg,#0c4a6e,#0369a1 50%,#14b8a6)",
      content: (
        <Stack>
          <Kicker>Built in the open</Kicker>
          <div className="relative w-56 h-56 md:w-80 md:h-80 self-start">
            <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
              <circle cx="100" cy="100" r="90" fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="14" />
              <circle cx="100" cy="100" r="90" fill="none" stroke="#fff" strokeWidth="14" strokeLinecap="round" className="wr-ring"
                style={{ ["--len" as string]: ringLen, strokeDasharray: ringLen, strokeDashoffset: ringLen * (1 - openPct / 100) } as CSSProperties} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-6xl md:text-8xl font-black"><Num to={openPct} format={(n) => `${n}%`} /></div>
          </div>
          <Big className="text-3xl md:text-6xl">of {y}'s new plugins are open source.</Big>
          <Body d={0.8}>{s.openSourceNew} of {s.newCount} come with source you can read, fork and learn from.</Body>
        </Stack>
      ),
    },
    {
      id: "foundations",
      background: "linear-gradient(160deg,#111827,#1f2937 60%,#78350f)",
      content: (
        <Stack>
          <Kicker>But none of it started from zero</Kicker>
          <Big className="text-5xl md:text-8xl">The originals<br />still carry it.</Big>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 mt-1">
            {s.foundations.plugins.map((p, i) => (
              <Link
                key={p.mctools_pluginid}
                to={pluginLink(p)}
                className="wr-rise pointer-events-auto rounded-2xl bg-white/10 hover:bg-white/15 p-3 md:p-4 flex flex-col items-center text-center gap-2"
                style={delay(0.4 + i * 0.1)}
              >
                <PluginLogo plugin={p} size={64} />
                <span className="font-bold text-sm md:text-base leading-tight">{p.mctools_name}</span>
                <span className="text-xs text-amber-300 font-semibold">{formatDownloads(p.mctools_totaldownloadcount)} · since {new Date(p.mctools_firstreleasedate).getUTCFullYear()}</span>
              </Link>
            ))}
          </div>
        </Stack>
      ),
    },
    {
      id: "still-shipping",
      background: "linear-gradient(135deg,#78350f,#b45309 50%,#f59e0b)",
      content: (
        <>
          <LogoMosaic plugins={s.foundations.stillShippingPlugins} count={30} opacity={0.35} />
          <Stack>
            <Kicker>Still shipping</Kicker>
            <div className="text-[8rem] md:text-[15rem] font-black leading-none tabular-nums"><Num to={s.foundations.stillShipping} /></div>
            <Big className="text-3xl md:text-6xl">plugins from 2016–2019 shipped updates in {y}.</Big>
            <Body d={0.7}>Years of maintenance, quietly done. {formatDownloads(s.foundations.stillShippingDownloads)} lifetime downloads between them.</Body>
          </Stack>
        </>
      ),
    },
    {
      id: "framework",
      background: "linear-gradient(135deg,#1e3a8a,#2563eb 50%,#0d9488)",
      content: (
        <>
          <div className="absolute right-0 top-0 h-full w-full md:w-1/2 flex items-center justify-center opacity-25 md:opacity-100">
            <div className="relative aspect-square h-[70%] md:h-auto md:w-[92%] max-h-full">
              <CommunityHeart people={[...s.newcomerBuilders, ...s.spotlight, ...s.pillars].filter((p) => p.avatar)} />
            </div>
          </div>
          <Stack>
            <div className="md:max-w-[46%] flex flex-col gap-5 md:gap-7">
              <Kicker>The part that makes it possible</Kicker>
              <Big className="text-4xl md:text-6xl">A framework built by the community, for the community.</Big>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { v: s.totalPlugins, l: "plugins", f: undefined },
                  { v: s.totalAuthors, l: "authors", f: undefined },
                  { v: s.totalDownloads, l: "downloads", f: (n: number) => formatDownloads(n) },
                ].map((x, i) => (
                  <div key={x.l} className="wr-rise" style={delay(0.4 + i * 0.15)}>
                    <div className="text-3xl md:text-4xl lg:text-5xl font-black tabular-nums whitespace-nowrap"><Num to={x.v} format={x.f} /></div>
                    <div className="text-sm md:text-lg text-white/80">{x.l}</div>
                  </div>
                ))}
              </div>
              <Body d={1}>XrmToolBox is a free way to build a tool, package it and put it in front of Power Platform professionals everywhere. Every plugin in this story exists because that path is open.</Body>
            </div>
          </Stack>
        </>
      ),
    },
    {
      id: "creator",
      background: "linear-gradient(135deg,#0f172a,#1d4ed8 55%,#dc2626)",
      content: (
        <Stack>
          <Kicker>And it all started with one person</Kicker>
          <div className="flex items-center gap-5 md:gap-8">
            <div className="wr-pop" style={delay(0.3)}>
              <Avatar src={CREATOR_PHOTO} name="Tanguy Touzard" size={144} />
            </div>
            <Big className="text-4xl md:text-7xl">Thank you,<br />Tanguy Touzard.</Big>
          </div>
          <Body d={0.6}>Creator of XrmToolBox. He built the framework this whole catalog stands on, and gave it to the community for free.</Body>
          <div className="grid grid-cols-3 gap-4 md:gap-8 max-w-2xl">
            {[
              { v: s.creator.plugins, l: "plugins of his own" },
              { v: s.creator.downloads, l: "downloads", f: (n: number) => formatDownloads(n) },
              { v: s.creator.updatedInYear, l: `updated in ${y}` },
            ].map((x, i) => (
              <div key={x.l} className="wr-rise" style={delay(0.9 + i * 0.15)}>
                <div className="text-3xl md:text-6xl font-black tabular-nums"><Num to={x.v} format={x.f} /></div>
                <div className="text-xs md:text-lg text-white/80">{x.l}</div>
              </div>
            ))}
          </div>
          <a
            className="wr-rise pointer-events-auto self-start rounded-full bg-white text-slate-900 font-bold px-5 py-2.5 hover:bg-white/90"
            style={delay(1.4)}
            href="https://www.linkedin.com/in/tanguytouzard/"
            target="_blank" rel="noreferrer"
          >Say thanks on LinkedIn</a>
        </Stack>
      ),
    },
    {
      id: "finale",
      background: "linear-gradient(135deg,#1e1b4b,#4338ca 45%,#db2777)",
      content: (
        <>
          <LogoMosaic plugins={s.foundations.plugins.concat(s.newcomers)} count={21} opacity={0.18} />
          <Confetti />
          <Stack>
            <Big className="text-5xl md:text-8xl">Thank you, builders.</Big>
            <Body d={0.4}>To everyone who wrote, fixed, packaged or just used a plugin this year.</Body>
            <div className="wr-rise grid grid-cols-3 gap-3 max-w-2xl pointer-events-auto" style={delay(0.7)}>
              {CARD_IDS.map((id) => (
                <Link key={id} to={`/${y}/card/${id}`} className="block hover:scale-[1.03] transition-transform"><ScaledCard id={id} stats={s} /></Link>
              ))}
            </div>
            <div className="wr-rise flex flex-wrap gap-3 pointer-events-auto" style={delay(1)}>
              <a
                className="rounded-full bg-white text-indigo-900 font-bold px-5 py-2.5 hover:bg-white/90"
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://xrm.jukkan.com/${y}`)}`}
                target="_blank" rel="noreferrer"
              >Share on LinkedIn</a>
              <Link className="rounded-full bg-white/15 font-semibold px-5 py-2.5 hover:bg-white/25" to={`/${y}/stats`}>Full stats</Link>
              <Link className="rounded-full bg-white/15 font-semibold px-5 py-2.5 hover:bg-white/25" to="/store">Browse the catalog</Link>
            </div>
          </Stack>
        </>
      ),
    },
  ];

  const byId: Record<string, Slide> = { ...x, ...Object.fromEntries(base.map((sl) => [sl.id, sl])) };
  const order = [
    "intro", "count", "years", "months", "day", "rhythm", "words", "why",
    "class", "voices", "spotlight", "open", "quiz",
    "foundations", "still-shipping", "timeline", "framework", "pillars", "finder", "creator", "finale",
  ];
  return order.map((id) => byId[id]);
}

