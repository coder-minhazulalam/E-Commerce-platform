"use client";

import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { X, Trash2, ShoppingBag, Heart, ArrowRight } from "lucide-react";
import { useWishlist } from "../lib/wishlist-context";
import { useCart } from "../lib/cart-context";
import { formatPriceBDT } from "../lib/products";
import { PRODUCT_IMAGE_MAP } from "./product-card";

export function WishlistDrawer() {
  const router = useRouter();
  const { items, isWishlistOpen, closeWishlist, removeFromWishlist, totalCount, clearWishlist } =
    useWishlist();
  const { addItem, openBag } = useCart();

  // Prevent background scroll when drawer is open
  useEffect(() => {
    if (isWishlistOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isWishlistOpen]);

  const handleMoveToBag = (item: (typeof items)[0]) => {
    const defaultSize = item.product.sizes?.[0] || "M";
    const defaultColor = item.product.colors?.[0]?.name || "Natural";
    addItem(item.product, defaultSize, defaultColor, 1);
    removeFromWishlist(item.id);
    closeWishlist();
    openBag();
  };

  const handleMoveAllToBag = () => {
    items.forEach((item) => {
      const defaultSize = item.product.sizes?.[0] || "M";
      const defaultColor = item.product.colors?.[0]?.name || "Natural";
      addItem(item.product, defaultSize, defaultColor, 1);
    });
    clearWishlist();
    closeWishlist();
    openBag();
  };

  return (
    <AnimatePresence>
      {isWishlistOpen && (
        <div
          className="fixed inset-0 z-50 overflow-hidden"
          aria-labelledby="wishlist-drawer-title"
          role="dialog"
          aria-modal="true"
        >
          {/* Dimmed backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeWishlist}
            className="fixed inset-0 bg-[#0c1712]/60 backdrop-blur-sm cursor-pointer"
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10 pointer-events-none">
            {/* Slide-over panel with spring physics */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="w-screen max-w-md pointer-events-auto bg-[#fcf9f4] shadow-2xl flex flex-col border-l border-[#c3c8c2]/50"
            >
              {/* Header */}
              <div className="p-6 border-b border-[#c3c8c2]/30 flex items-center justify-between bg-[#f6f3ee]">
                <div className="flex items-center gap-2.5">
                  <Heart className="w-5 h-5 text-[#755a21] fill-[#755a21]" />
                  <h2
                    id="wishlist-drawer-title"
                    className="font-serif text-lg text-[#1c1c19] tracking-wide"
                  >
                    Atelier Wishlist
                  </h2>
                  <span className="px-2 py-0.5 text-[11px] font-semibold bg-[#243329] text-[#fed892] rounded-full">
                    {totalCount} {totalCount === 1 ? "piece" : "pieces"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={closeWishlist}
                  aria-label="Close Wishlist"
                  className="p-1.5 text-[#434844] hover:text-[#1c1c19] transition-colors rounded-full hover:bg-black/5 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List / Empty State */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {items.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4">
                    <div className="w-16 h-16 rounded-full bg-[#f6f3ee] border border-[#c3c8c2]/50 flex items-center justify-center mb-4">
                      <Heart className="w-7 h-7 text-[#755a21]" />
                    </div>
                    <h3 className="font-serif text-lg text-[#1c1c19] mb-1">Your Wishlist is Empty</h3>
                    <p className="text-xs text-[#737873] max-w-[260px] leading-relaxed mb-6">
                      Curate pieces from our Dhaka Handloom collections and keep them here for bespoke consideration.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        closeWishlist();
                        router.push("/shop");
                      }}
                      className="px-6 py-3 bg-[#243329] hover:bg-[#1a261e] text-[#fed892] hover:text-white uppercase tracking-widest text-xs font-semibold rounded-none border border-[#755a21]/50 shadow-sm transition-all cursor-pointer flex items-center gap-2"
                    >
                      <span>Explore Shop</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {items.map((item) => {
                      const imageSrc =
                        PRODUCT_IMAGE_MAP[item.product.id] ||
                        item.product.images?.hero_flatlay ||
                        PRODUCT_IMAGE_MAP["OOT-PAN-001"];

                      return (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          className="flex gap-4 p-4 bg-white border border-[#c3c8c2]/40 rounded-sm shadow-xs hover:border-[#755a21]/40 transition-colors"
                        >
                          {/* Image */}
                          <Link
                            href={`/products/${item.product.id}`}
                            onClick={closeWishlist}
                            className="relative w-20 h-24 bg-[#f6f3ee] shrink-0 overflow-hidden border border-[#c3c8c2]/30 cursor-pointer"
                          >
                            <Image
                              src={imageSrc}
                              alt={item.product.name}
                              fill
                              sizes="80px"
                              className="object-cover object-top hover:scale-105 transition-transform duration-500"
                            />
                          </Link>

                          {/* Info */}
                          <div className="flex-1 flex flex-col justify-between min-w-0">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <Link
                                  href={`/products/${item.product.id}`}
                                  onClick={closeWishlist}
                                  className="font-serif text-sm text-[#1c1c19] hover:underline truncate block"
                                >
                                  {item.product.name}
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => removeFromWishlist(item.id)}
                                  aria-label="Remove from Wishlist"
                                  className="text-[#737873] hover:text-red-700 transition-colors p-1"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                              <p className="text-[11px] text-[#737873] uppercase tracking-wider mt-0.5">
                                {item.product.collection}
                              </p>
                              <p className="font-serif text-sm font-semibold text-[#1c1c19] mt-1.5">
                                {formatPriceBDT(item.product.price_bdt)}
                              </p>
                            </div>

                            {/* Move to Bag button */}
                            <div className="mt-3">
                              <button
                                type="button"
                                onClick={() => handleMoveToBag(item)}
                                className="w-full py-2 px-3 bg-[#243329] hover:bg-[#1a261e] text-[#fed892] hover:text-white text-[11px] uppercase tracking-widest font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <ShoppingBag className="w-3.5 h-3.5 text-[#fed892]" />
                                <span>Move to Bag</span>
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer */}
              {items.length > 0 && (
                <div className="p-6 border-t border-[#c3c8c2]/30 bg-[#f6f3ee] space-y-3">
                  <button
                    type="button"
                    onClick={handleMoveAllToBag}
                    className="w-full py-3.5 bg-[#243329] hover:bg-[#1a261e] text-[#fed892] hover:text-white uppercase tracking-widest text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm"
                  >
                    <ShoppingBag className="w-4 h-4 text-[#fed892]" />
                    <span>Move All to Bag ({totalCount})</span>
                  </button>

                  <button
                    type="button"
                    onClick={closeWishlist}
                    className="w-full py-2.5 text-xs text-[#434844] hover:text-[#1c1c19] uppercase tracking-widest font-medium text-center hover:underline cursor-pointer"
                  >
                    Continue Browsing
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
