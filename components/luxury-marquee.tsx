"use client";

import React from "react";
import { motion } from "framer-motion";

interface LuxuryMarqueeProps {
  items?: string[];
  speed?: number; // duration in seconds for full loop
  theme?: "light" | "dark";
}

const DEFAULT_MARQUEE_ITEMS = [
  "HANDLOOM DHAKA JAMDANI",
  "ARCHITECTURAL SILHOUETTES",
  "BESPOKE ATELIER TAILORING",
  "PURE RAJSHAHI SILKS",
  "COMPLIMENTARY EXPRESS DISPATCH OVER ৳5,000",
  "100% ARTISAN HAND-SPUN KHADI",
  "TRADITION REFINED FOR TODAY",
  "WHITE-GLOVE COURIER PACKAGING",
];

export function LuxuryMarquee({
  items = DEFAULT_MARQUEE_ITEMS,
  speed = 28,
  theme = "light",
}: LuxuryMarqueeProps) {
  const isDark = theme === "dark";

  return (
    <div
      className={`w-full overflow-hidden select-none py-3 border-y transition-colors ${
        isDark
          ? "bg-[#18231c] text-[#fed892] border-[#755a21]/30"
          : "bg-[#f6f3ee] text-[#243329] border-[#c3c8c2]/40"
      }`}
      aria-hidden="true"
    >
      <div className="flex w-max">
        {/* Track 1 */}
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            ease: "linear",
            duration: speed,
            repeat: Infinity,
          }}
          className="flex items-center shrink-0"
        >
          {items.concat(items).map((text, idx) => (
            <div key={idx} className="flex items-center gap-6 sm:gap-10 px-3 sm:px-5">
              <span className="font-serif text-[11px] sm:text-xs uppercase tracking-[0.22em] font-medium whitespace-nowrap">
                {text}
              </span>
              <span className="text-[8px] text-[#755a21] opacity-75">✦</span>
            </div>
          ))}
        </motion.div>

        {/* Track 2 for seamless infinite loop */}
        <motion.div
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            ease: "linear",
            duration: speed,
            repeat: Infinity,
          }}
          className="flex items-center shrink-0"
        >
          {items.concat(items).map((text, idx) => (
            <div key={`track2-${idx}`} className="flex items-center gap-6 sm:gap-10 px-3 sm:px-5">
              <span className="font-serif text-[11px] sm:text-xs uppercase tracking-[0.22em] font-medium whitespace-nowrap">
                {text}
              </span>
              <span className="text-[8px] text-[#755a21] opacity-75">✦</span>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
