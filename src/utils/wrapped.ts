import type { Plugin } from "@/types/plugin";
import { parseCategories } from "@/utils/pluginUtils";

export const WRAPPED_YEAR = 2026;

// Author name under which Tanguy Touzard publishes his own plugins in the catalog
const CREATOR_AUTHOR = "MscrmTools";

const yearOf = (date: string | null | undefined) => (date ? new Date(date).getUTCFullYear() : null);

/** GitHub serves an avatar for any owner; used when the project lives on GitHub. */
function githubAvatar(projectUrl?: string | null): string | null {
  const owner = projectUrl?.match(/^https?:\/\/github\.com\/([^/]+)\//i)?.[1];
  return owner ? `https://github.com/${owner}.png?size=120` : null;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface WrappedStats {
  year: number;
  asOf: string;
  totalPlugins: number;
  totalAuthors: number;
  totalDownloads: number;
  newCount: number;
  previousYearNew: number;
  multipleOfPreviousYear: number;
  byYear: { year: number; count: number }[];
  byMonth: { month: string; count: number }[];
  peakMonth: { month: string; count: number };
  newAuthors: number;
  firstTimeAuthors: number;
  prolificNewcomers: { author: string; count: number }[];
  openSourceNew: number;
  topNewcomers: Plugin[];
  newcomerDownloads: number;
  medianNewcomerDownloads: number;
  topCategories: { name: string; count: number }[];
  creator: { plugins: number; downloads: number; updatedInYear: number };
  newcomers: Plugin[];
  newcomerBuilders: { author: string; avatar: string | null; plugins: number }[];
  foundations: {
    plugins: Plugin[];
    stillShippingPlugins: Plugin[];
    stillShipping: number;
    stillShippingDownloads: number;
    olderUpdatedInYear: number;
  };
}

/** Everything the Wrapped page and share cards show, derived from the catalog data. */
export function computeWrapped(plugins: Plugin[], year: number): WrappedStats {
  const firstYear = (p: Plugin) => yearOf(p.mctools_firstreleasedate);
  const latestYear = (p: Plugin) => yearOf(p.mctools_latestreleasedate);
  const downloads = (p: Plugin) => p.mctools_totaldownloadcount || 0;

  const years = plugins.map(firstYear).filter((y): y is number => y !== null);
  const minYear = Math.min(...years);
  const byYear = Array.from({ length: year - minYear + 1 }, (_, i) => {
    const y = minYear + i;
    return { year: y, count: plugins.filter((p) => firstYear(p) === y).length };
  });

  const newPlugins = plugins.filter((p) => firstYear(p) === year);
  const previousYearNew = byYear.find((b) => b.year === year - 1)?.count ?? 0;

  const byMonth = MONTHS.map((month, i) => ({
    month,
    count: newPlugins.filter((p) => new Date(p.mctools_firstreleasedate).getUTCMonth() === i).length,
  }));
  const peakMonth = byMonth.reduce((best, m) => (m.count > best.count ? m : best), byMonth[0]);

  const earlierAuthors = new Set(
    plugins.filter((p) => (firstYear(p) ?? year) < year).map((p) => p.mctools_authors),
  );
  const newAuthorSet = new Set(newPlugins.map((p) => p.mctools_authors));
  const authorCounts = new Map<string, number>();
  newPlugins.forEach((p) => authorCounts.set(p.mctools_authors, (authorCounts.get(p.mctools_authors) ?? 0) + 1));

  const sortedDownloads = newPlugins.map(downloads).sort((a, b) => a - b);
  const categories = new Map<string, number>();
  newPlugins.forEach((p) =>
    parseCategories(p.mctools_categorieslist).forEach((c) => categories.set(c, (categories.get(c) ?? 0) + 1)),
  );

  const creatorPlugins = plugins.filter((p) => p.mctools_authors === CREATOR_AUTHOR);
  const legacy = plugins.filter((p) => (firstYear(p) ?? year) <= 2019 && latestYear(p) === year);

  const asOf = plugins
    .flatMap((p) => [p.mctools_firstreleasedate, p.mctools_latestreleasedate])
    .filter((d): d is string => !!d && yearOf(d) === year)
    .sort()
    .at(-1) ?? `${year}-12-31`;

  return {
    year,
    asOf: asOf.slice(0, 10),
    totalPlugins: plugins.length,
    totalAuthors: new Set(plugins.map((p) => p.mctools_authors)).size,
    totalDownloads: plugins.reduce((s, p) => s + downloads(p), 0),
    newCount: newPlugins.length,
    previousYearNew,
    multipleOfPreviousYear: previousYearNew ? newPlugins.length / previousYearNew : 0,
    byYear,
    byMonth,
    peakMonth,
    newAuthors: newAuthorSet.size,
    firstTimeAuthors: [...newAuthorSet].filter((a) => !earlierAuthors.has(a)).length,
    prolificNewcomers: [...authorCounts.entries()]
      .filter(([author]) => !earlierAuthors.has(author))
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([author, count]) => ({ author, count })),
    openSourceNew: newPlugins.filter((p) => p.mctools_isopensource).length,
    topNewcomers: [...newPlugins].sort((a, b) => downloads(b) - downloads(a)).slice(0, 6),
    newcomerDownloads: newPlugins.reduce((s, p) => s + downloads(p), 0),
    medianNewcomerDownloads: sortedDownloads[Math.floor(sortedDownloads.length / 2)] ?? 0,
    topCategories: [...categories.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count })),
    creator: {
      plugins: creatorPlugins.length,
      downloads: creatorPlugins.reduce((sum, p) => sum + downloads(p), 0),
      updatedInYear: creatorPlugins.filter((p) => latestYear(p) === year).length,
    },
    newcomers: [...newPlugins].sort((a, b) => downloads(b) - downloads(a)),
    newcomerBuilders: [...authorCounts.entries()]
      .filter(([author]) => !earlierAuthors.has(author))
      .map(([author, count]) => ({
        author,
        avatar: githubAvatar(newPlugins.find((p) => p.mctools_authors === author)?.mctools_projecturl),
        plugins: count,
      }))
      .sort((a, b) => Number(!!b.avatar) - Number(!!a.avatar) || b.plugins - a.plugins),
    foundations: {
      stillShippingPlugins: [...legacy].sort((a, b) => downloads(b) - downloads(a)),
      plugins: [...plugins].sort((a, b) => downloads(b) - downloads(a)).slice(0, 8),
      stillShipping: legacy.length,
      stillShippingDownloads: legacy.reduce((s, p) => s + downloads(p), 0),
      olderUpdatedInYear: plugins.filter((p) => (firstYear(p) ?? year) < year && latestYear(p) === year).length,
    },
  };
}
