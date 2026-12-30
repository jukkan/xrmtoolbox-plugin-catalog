import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { plugins } from "@/data/plugins";
import { allAuthors, authorRecap, WRAPPED_YEAR } from "@/utils/wrapped";
import { formatDownloads } from "@/utils/pluginUtils";
import { Avatar } from "./media";

export function Finder() {
  const [query, setQuery] = useState("");
  const authors = useMemo(() => allAuthors(plugins), []);
  const exact = authors.find((a) => a.toLowerCase() === query.trim().toLowerCase());
  const recap = exact ? authorRecap(plugins, WRAPPED_YEAR, exact) : null;

  return (
    <div data-wr-interactive className="grid gap-4 max-w-2xl">
      <label className="grid gap-2">
        <span className="sr-only">Your author name</span>
        <input
          list="wr-authors"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Start typing your author name…"
          className="pointer-events-auto w-full rounded-2xl bg-white/90 text-slate-900 placeholder:text-slate-500 px-5 py-3 md:py-4 text-lg md:text-xl outline-none focus-visible:ring-4 ring-white/50"
        />
        <datalist id="wr-authors">{authors.map((a) => <option key={a} value={a} />)}</datalist>
      </label>
      {query && !recap && <p className="text-white/80">Pick a name from the list. It must match the author name shown in the catalog.</p>}
      {recap && (
        <div className="wr-pop rounded-3xl bg-black/25 p-4 md:p-6 grid gap-3">
          <div className="flex items-center gap-4">
            <Avatar src={recap.avatar} name={recap.author} size={72} />
            <div className="min-w-0">
              <div className="text-2xl md:text-3xl font-black truncate">{recap.author}</div>
              <div className="text-white/80 text-sm md:text-base">
                {recap.plugins.length} plugin{recap.plugins.length > 1 ? "s" : ""} · {formatDownloads(recap.downloads)} downloads · building since {recap.firstYear}
              </div>
            </div>
          </div>
          <div className="text-white/90">
            Most-loved: <strong>{recap.topPlugin.mctools_name}</strong>.{recap.newInYear > 0 && <> {recap.newInYear} new in {WRAPPED_YEAR}.</>}
          </div>
          <Link
            to={`/${WRAPPED_YEAR}/card/me?author=${encodeURIComponent(recap.author)}`}
            className="pointer-events-auto self-start rounded-full bg-white text-slate-900 font-bold px-5 py-2.5 hover:bg-white/90"
          >Open my share card</Link>
        </div>
      )}
    </div>
  );
}
