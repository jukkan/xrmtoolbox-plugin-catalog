import { useMemo } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { StoreLayout } from "@/components/store/StoreLayout";
import { SEO } from "@/components/SEO";
import { ScaledCard } from "@/components/wrapped/WrappedCards";
import { CARD_IDS, type CardId } from "@/components/wrapped/cards";
import { plugins } from "@/data/plugins";
import { computeWrapped, WRAPPED_YEAR } from "@/utils/wrapped";
import { formatDownloads } from "@/utils/pluginUtils";

const BLUE = "#4A9EFF";
const MUTED = "#CBD5E1";
const GRID = "hsl(220 13% 91%)";
const TOOLTIP_STYLE = { borderRadius: "8px", border: `1px solid ${GRID}`, fontSize: 13 };

const CARD_TITLES: Record<CardId, string> = {
  hero: "The headline",
  foundations: "The foundations",
  "new-voices": "New voices",
};

const pluginPath = (nugetId?: string, fallback?: string) => `/store/plugin/${encodeURIComponent(nugetId || fallback || "")}`;

export function WrappedPage() {
  const stats = useMemo(() => computeWrapped(plugins, WRAPPED_YEAR), []);
  const year = stats.year;
  const openPct = Math.round((stats.openSourceNew / stats.newCount) * 100);
  const asOf = new Date(stats.asOf).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const description = `${stats.newCount} new XrmToolBox plugins in ${year}, ${stats.multipleOfPreviousYear.toFixed(1)}× the year before, from ${stats.newAuthors} builders. A look back at the community-built plugin ecosystem.`;

  return (
    <StoreLayout plugins={plugins} showHero={false}>
      <SEO
        title={`XrmToolBox ${year} Wrapped`}
        description={description}
        keywords="XrmToolBox, 2026 wrapped, Power Platform plugins, Dataverse tools, XRM community"
        canonical={`/${year}/stats`}
      />

      <div className="-mx-4 md:-mx-8">
        <div className="gradient-hero text-white py-20 px-4 text-center">
          <div className="max-w-4xl mx-auto">
            <div className="text-sm font-semibold uppercase tracking-widest text-white/70 mb-6">XrmToolBox {year} Wrapped · full stats</div>
            <div className="text-8xl md:text-9xl font-black leading-none tabular-nums">{stats.newCount}</div>
            <h1 className="text-3xl md:text-5xl font-extrabold mt-4">new plugins in {year}</h1>
            <p className="text-xl text-white/80 mt-6 max-w-2xl mx-auto">
              {stats.multipleOfPreviousYear.toFixed(1)}× the {stats.previousYearNew} released in {year - 1}, built by {stats.newAuthors} people, {stats.firstTimeAuthors} of them publishing a plugin for the first time.
            </p>
            <p className="text-sm text-white/60 mt-8">Data through {asOf} · <Link to={`/${year}`} className="underline">Watch the story</Link></p>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-4 md:px-8 py-14 space-y-20">
          <section>
            <h2 className="text-2xl font-bold mb-1">New plugins per year</h2>
            <p className="text-muted-foreground text-sm mb-6">By first release date. 2023 and 2024 were the quietest years in the catalog; {year} is bigger than 2016–2018 combined.</p>
            <div className="h-72 rounded-xl border bg-card p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byYear}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="year" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="count" name="New plugins" radius={[4, 4, 0, 0]}>
                    {stats.byYear.map((b) => (
                      <Cell key={b.year} fill={b.year === year ? BLUE : MUTED} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-1">Month by month</h2>
            <p className="text-muted-foreground text-sm mb-6">
              {stats.peakMonth.month} was the busiest month with {stats.peakMonth.count} new plugins.
            </p>
            <div className="h-64 rounded-xl border bg-card p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.byMonth}>
                  <CartesianGrid strokeDasharray="3 3" stroke={GRID} vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="count" name="New plugins" fill={BLUE} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-1">Why the jump?</h2>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-600 mb-3">Editorial opinion, not measured from the data</p>
            <div className="space-y-4 text-lg leading-relaxed">
              <p>
                The likely driver is AI coding agents. They made it practical to turn a one-off Dataverse script into a packaged, shareable XrmToolBox plugin in an afternoon. The catalog cannot confirm this: it does not record how a plugin was built, so treat it as an informed guess.
              </p>
              <p>
                What the data does show is the shape of the surge. Many of the builders are new, nearly all of the new plugins are open source, and adoption is still tiny next to the established tools. Writing a plugin got cheap. Earning users did not.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-1">Class of {year}</h2>
            <p className="text-muted-foreground text-sm mb-6">
              Top new plugins by lifetime downloads. The {stats.newCount} newcomers have {formatDownloads(stats.newcomerDownloads)} downloads combined; the median new plugin has {stats.medianNewcomerDownloads}.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {stats.topNewcomers.map((p) => (
                <Link
                  key={p.mctools_pluginid}
                  to={pluginPath(p.mctools_nugetid, p.mctools_pluginid)}
                  className="rounded-xl border bg-card p-4 hover:shadow-md transition-shadow"
                >
                  <div className="font-semibold">{p.mctools_name}</div>
                  <div className="text-sm text-muted-foreground">
                    {p.mctools_authors} · {formatDownloads(p.mctools_totaldownloadcount)} downloads
                  </div>
                </Link>
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-6">
              Most new plugins landed in {stats.topCategories.map((c) => c.name).slice(0, 3).join(", ")}. {openPct}% of them are open source.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-1">New voices</h2>
            <p className="text-muted-foreground text-sm mb-6">
              {stats.newAuthors} authors released something new in {year}; {stats.firstTimeAuthors} had never published a plugin before.
              {stats.prolificNewcomers.length > 0 && (
                <> Most prolific newcomers: {stats.prolificNewcomers.map((a) => `${a.author} (${a.count})`).join(", ")}.</>
              )}
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-1">The foundations</h2>
            <p className="text-muted-foreground text-sm mb-6">
              The ecosystem the newcomers build on. {stats.foundations.stillShipping} plugins first released in 2016–2019 still shipped updates in {year}, and {stats.foundations.olderUpdatedInYear} plugins from before {year} were updated in total.
            </p>
            <div className="rounded-xl border bg-card divide-y">
              {stats.foundations.plugins.map((p) => (
                <Link
                  key={p.mctools_pluginid}
                  to={pluginPath(p.mctools_nugetid, p.mctools_pluginid)}
                  className="flex items-center justify-between gap-4 p-4 hover:bg-muted/50"
                >
                  <span className="font-medium">{p.mctools_name}</span>
                  <span className="text-sm text-muted-foreground text-right">
                    since {new Date(p.mctools_firstreleasedate).getUTCFullYear()} · {formatDownloads(p.mctools_totaldownloadcount)} downloads
                  </span>
                </Link>
              ))}
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-3">A community-built framework</h2>
            <p className="text-lg leading-relaxed">
              {stats.totalPlugins} plugins from {stats.totalAuthors} authors, {formatDownloads(stats.totalDownloads)} downloads in total. XrmToolBox gives anyone a free way to build a tool, package it and put it in front of Power Platform professionals worldwide. Every plugin above, from the 2016 originals to this year's newcomers, exists because that path is open.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-1">Share it</h2>
            <p className="text-muted-foreground text-sm mb-6">
              Three cards sized for LinkedIn (1200×627). Open one at full size to screenshot it.
            </p>
            <div className="space-y-8">
              {CARD_IDS.map((id) => (
                <div key={id}>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{CARD_TITLES[id]}</h3>
                    <Link to={`/${year}/card/${id}`} className="text-sm underline underline-offset-2 text-muted-foreground hover:text-foreground">
                      Open full size
                    </Link>
                  </div>
                  <ScaledCard id={id} stats={stats} />
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </StoreLayout>
  );
}
