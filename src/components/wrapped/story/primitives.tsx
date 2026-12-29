import type { ReactNode } from "react";
import { delay } from "./delay";

export const Kicker = ({ children }: { children: ReactNode }) => (
  <p className="wr-rise text-sm md:text-base font-bold uppercase tracking-[0.25em] text-white/70">{children}</p>
);
export const Big = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <h2 className={`wr-rise font-black leading-[0.95] tracking-tight ${className}`} style={delay(0.1)}>{children}</h2>
);
export const Body = ({ children, d = 0.4 }: { children: ReactNode; d?: number }) => (
  <p className="wr-rise text-lg md:text-2xl text-white/85 max-w-2xl leading-snug" style={delay(d)}>{children}</p>
);
export const Stack = ({ children }: { children: ReactNode }) => (
  <div className="relative z-10 h-full flex flex-col justify-center gap-5 md:gap-7 px-7 md:px-16 max-w-5xl mx-auto w-full">{children}</div>
);
