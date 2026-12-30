import { useState } from "react";
import { Link } from "react-router-dom";
import { PartyPopper, X } from "lucide-react";

const STORAGE_KEY = "wrapped-2026-banner-dismissed";

const readDismissed = () => {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return false;
  }
};

export function WrappedBanner() {
  const [dismissed, setDismissed] = useState(readDismissed);
  if (dismissed) return null;

  const dismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // storage unavailable: the banner just returns next visit
    }
  };

  return (
    <div className="relative bg-gradient-to-r from-indigo-700 via-purple-600 to-pink-600 text-white">
      <Link to="/2026" className="flex items-center justify-center gap-3 px-12 py-3 text-sm md:text-base hover:brightness-110 transition">
        <PartyPopper size={20} className="shrink-0" />
        <span className="font-semibold">XrmToolBox 2026 Wrapped</span>
        <span className="hidden sm:inline text-white/85">See the community's year in plugins.</span>
        <span className="rounded-full bg-white/20 px-3 py-0.5 font-semibold whitespace-nowrap">Watch →</span>
      </Link>
      <button
        type="button"
        aria-label="Dismiss 2026 Wrapped banner"
        onClick={dismiss}
        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-white/80 hover:bg-white/20 hover:text-white"
      >
        <X size={16} />
      </button>
    </div>
  );
}
