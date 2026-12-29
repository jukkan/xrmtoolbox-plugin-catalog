import { useMemo } from "react";
import { SEO } from "@/components/SEO";
import { WrappedStory } from "@/components/wrapped/story/WrappedStory";
import { plugins } from "@/data/plugins";
import { computeWrapped, WRAPPED_YEAR } from "@/utils/wrapped";

export function WrappedStoryPage() {
  const stats = useMemo(() => computeWrapped(plugins, WRAPPED_YEAR), []);
  return (
    <>
      <SEO
        title={`XrmToolBox ${stats.year} Wrapped`}
        description={`${stats.newCount} new XrmToolBox plugins in ${stats.year}, ${stats.multipleOfPreviousYear.toFixed(1)}× the year before. Walk through the community's year in plugins.`}
        keywords="XrmToolBox, 2026 wrapped, Power Platform plugins, Dataverse tools"
        canonical={`/${stats.year}`}
      />
      <WrappedStory stats={stats} />
    </>
  );
}
