"use client";

import React from "react";
import { motion } from "framer-motion";

const CATEGORIES = [
  { id: "all", label: "ALL PIECES" },
  { id: "panjabi", label: "PANJABI" },
  { id: "shirts", label: "SHIRTS" },
  { id: "pants", label: "PANTS" },
  { id: "saree", label: "SAREE" },
  { id: "three-piece", label: "THREE-PIECE" },
  { id: "lehenga", label: "LEHENGA" },
  { id: "suits", label: "SUITS & BLAZERS" },
  { id: "kids", label: "THE LITTLE EDIT (KIDS)" },
];

interface CategoryNavProps {
  activeCategory: string;
  onSelectCategory: (cat: string) => void;
}

export function CategoryNav({ activeCategory, onSelectCategory }: CategoryNavProps) {
  return (
    <section id="category-nav" className="w-full bg-[#f6f3ee] py-6 border-y border-[#c3c8c2]/30">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <span className="text-[11px] uppercase text-[#434844] tracking-[0.16em] font-medium">
          SHOP THE COLLECTION
        </span>
        <nav aria-label="Category Navigation" className="flex flex-wrap items-center gap-x-6 sm:gap-x-8 gap-y-3">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <motion.button
                key={cat.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => onSelectCategory(cat.id)}
                className={`cat-nav-item text-xs uppercase tracking-wider cursor-pointer font-medium transition-colors relative py-1 ${
                  isActive ? "active text-[#1c1c19] font-semibold" : "text-[#434844] hover:text-[#1c1c19]"
                }`}
              >
                <span>{cat.label}</span>
                {isActive && (
                  <motion.div
                    layoutId="categoryActiveIndicator"
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#243329]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </motion.button>
            );
          })}
        </nav>
      </div>
    </section>
  );
}
