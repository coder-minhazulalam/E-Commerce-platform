"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { type OotfyProduct } from "../lib/products";
import { ProductCard } from "./product-card";

interface NewArrivalsSectionProps {
  products: OotfyProduct[];
  onQuickAdd?: (product: OotfyProduct) => void;
  onToggleWishlist?: (product: OotfyProduct) => void;
  wishlistIds?: Set<string>;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.25, 1, 0.5, 1] },
  },
};

export function NewArrivalsSection({
  products,
  onQuickAdd,
  onToggleWishlist,
  wishlistIds = new Set(),
}: NewArrivalsSectionProps) {
  // Display initial 4 curated arrivals
  const curatedProducts = products.slice(0, 4);

  return (
    <section className="w-full bg-[#fcf9f4] py-16 lg:py-24" id="new-arrivals">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="flex items-end justify-between mb-8 lg:mb-12"
        >
          <div>
            <span className="text-[11px] uppercase text-[#755a21] block mb-1 tracking-widest font-medium">
              Curated Releases
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#1c1c19] tracking-tight">
              New Arrivals
            </h2>
          </div>
          <Link
            href="/shop"
            className="group text-xs uppercase tracking-widest text-[#1c1c19] hover:text-[#755a21] transition-colors inline-flex items-center gap-2 font-medium"
          >
            <span>View All ({products.length})</span>
            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-40px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8"
        >
          {curatedProducts.map((product) => (
            <motion.div key={product.id} variants={itemVariants}>
              <ProductCard
                product={product}
                onQuickAdd={onQuickAdd}
                onToggleWishlist={onToggleWishlist}
                isWishlisted={wishlistIds.has(product.id)}
              />
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
