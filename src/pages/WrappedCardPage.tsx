import { useParams, useSearchParams } from "react-router-dom";
import { plugins } from "@/data/plugins";
import { authorRecap, computeWrapped, WRAPPED_YEAR } from "@/utils/wrapped";
import { MeCard, WrappedCard } from "@/components/wrapped/WrappedCards";
import { CARD_IDS, CARD_HEIGHT, CARD_WIDTH, type CardId } from "@/components/wrapped/cards";
import NotFound from "./NotFound";

/** Bare fixed-size card for screenshots (e.g. 1200x627 PNG for LinkedIn). */
export function WrappedCardPage() {
  const { cardId } = useParams();
  const [search] = useSearchParams();
  if (cardId === "me") {
    const recap = authorRecap(plugins, WRAPPED_YEAR, search.get("author") ?? "");
    if (!recap) return <NotFound />;
    return (
      <div id="wrapped-card" style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}>
        <MeCard recap={recap} year={WRAPPED_YEAR} />
      </div>
    );
  }
  if (!CARD_IDS.includes(cardId as CardId)) return <NotFound />;
  const stats = computeWrapped(plugins, WRAPPED_YEAR);
  return (
    <div id="wrapped-card" style={{ width: CARD_WIDTH, height: CARD_HEIGHT }}>
      <WrappedCard id={cardId as CardId} stats={stats} />
    </div>
  );
}
