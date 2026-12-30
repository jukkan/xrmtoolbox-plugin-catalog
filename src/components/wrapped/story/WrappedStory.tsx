import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Share2, X } from "lucide-react";
import type { WrappedStats } from "@/utils/wrapped";
import { getSlides } from "./slides";
import "./story.css";

export function WrappedStory({ stats }: { stats: WrappedStats }) {
  const slides = getSlides(stats);
  const navigate = useNavigate();
  const [index, setIndex] = useState(() => {
    const n = Number(window.location.hash.slice(1)) - 1;
    return Number.isInteger(n) && n >= 0 && n < slides.length ? n : 0;
  });
  const touchX = useRef<number | null>(null);
  const direction = useRef<"next" | "prev">("next");
  const [toast, setToast] = useState<string | null>(null);

  const go = useCallback((delta: number) => {
    direction.current = delta > 0 ? "next" : "prev";
    setIndex((i) => Math.min(slides.length - 1, Math.max(0, i + delta)));
  }, [slides.length]);

  const share = async () => {
    const url = `${window.location.origin}/${stats.year}#${index + 1}`;
    const title = `XrmToolBox ${stats.year} Wrapped`;
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setToast("Link to this slide copied");
    } catch {
      setToast(url);
    }
    window.setTimeout(() => setToast(null), 2500);
  };

  useEffect(() => {
    window.history.replaceState(null, "", `#${index + 1}`);
  }, [index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [data-wr-interactive]")) return;
      if (e.key === " " && target?.closest("button, a")) return;
      if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") { e.preventDefault(); go(1); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); go(-1); }
      else if (e.key === "Escape") navigate("/store");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, navigate]);

  const slide = slides[index];

  return (
    <div
      className="wr-root fixed inset-0 z-50 text-white overflow-hidden select-none bg-slate-950" role="region" aria-label={`XrmToolBox ${stats.year} Wrapped, slide ${index + 1} of ${slides.length}`}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        touchX.current = null;
      }}
    >
      <div key={slide.id} className="wr-bg wr-fade absolute inset-0" style={{ background: slide.background, backgroundSize: "200% 200%" }} />

      {/* Tap zones sit under the slide content, which only re-enables pointer events on links */}
      <button aria-label="Previous slide" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} className="absolute inset-y-0 left-0 w-1/3 z-10 cursor-w-resize outline-none focus:outline-none focus-visible:outline-none" onClick={() => go(-1)} />
      <button aria-label="Next slide" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} className="absolute inset-y-0 right-0 w-2/3 z-10 cursor-e-resize outline-none focus:outline-none focus-visible:outline-none" onClick={() => go(1)} />

      <div key={slide.id} aria-live="polite" className={`absolute inset-0 z-20 pointer-events-none overflow-y-auto ${direction.current === "next" ? "wr-in-right" : "wr-in-left"}`}>
        <div className="relative min-h-full pt-14 pb-10">{slide.content}</div>
      </div>

      {toast && <div role="status" className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 rounded-full bg-black/70 px-4 py-2 text-sm">{toast}</div>}

      <div className="absolute top-0 inset-x-0 z-30 px-3 pt-3 flex gap-1.5 pointer-events-none">
        {slides.map((s, i) => (
          <div key={s.id} className="h-1 flex-1 rounded-full bg-white/25 overflow-hidden">
            <div className={`h-full bg-white origin-left ${i < index ? "scale-x-100" : "scale-x-0"}`} style={i === index ? { animation: "wr-progress .5s ease-out forwards" } : undefined} />
          </div>
        ))}
      </div>
      <div className="absolute top-6 right-3 z-30 flex items-center gap-3 text-xs text-white/70">
        <span>{index + 1} / {slides.length}</span>
        <button aria-label="Share this slide" className="rounded-full bg-black/25 p-2 hover:bg-black/40" onClick={share}><Share2 className="h-4 w-4" /></button>
        <button aria-label="Close" className="rounded-full bg-black/25 p-2 hover:bg-black/40" onClick={() => navigate("/store")}><X className="h-4 w-4" /></button>
      </div>
    </div>
  );
}
