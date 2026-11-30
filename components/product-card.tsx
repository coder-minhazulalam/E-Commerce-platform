"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Heart, ShoppingBag, Eye, Tag } from "lucide-react";
import { type OotfyProduct, formatPriceBDT } from "../lib/products";
import { useWishlist } from "../lib/wishlist-context";

interface ProductCardProps {
  product: OotfyProduct;
  onQuickAdd?: (product: OotfyProduct) => void;
  onToggleWishlist?: (product: OotfyProduct) => void;
  isWishlisted?: boolean;
  showPrice?: boolean;
}

// 100% Clothing-Only / Garment-Only photographic mapping (NO human models/people, NO brand watermarks)
export const PRODUCT_IMAGE_MAP: Record<string, string> = {
  // Panjabis (Men)
  "OOT-PAN-001": "/assets/products/ivory-panjabi-embroidered-hd.jpg",
  "OOT-PAN-005": "/assets/eid/eid-espresso-panjabi.jpg",
  "OOT-PAN-011": "/assets/products/ivory-panjabi-embroidered-hd.jpg",
  "OOT-PAN-014": "/assets/products/obsidian-black-panjabi-hd.jpg",
  "OOT-PAN-019": "/assets/products/ivory-panjabi-embroidered-hd.jpg",
  "OOT-PAN-025": "/assets/products/ivory-panjabi-embroidered-hd.jpg",
  "OOT-PAN-030": "/assets/products/obsidian-black-panjabi-hd.jpg",
  "OOT-PAN-039": "/assets/products/slate-grey-panjabi-hd.jpg",
  "OOT-PAN-040": "/assets/eid/eid-espresso-panjabi.jpg",

  // Sarees (Women)
  "OOT-SAR-002": "/assets/products/jamdani-saree-clean.jpg",
  "OOT-SAR-006": "/assets/eid/eid-folded-silks.jpg",
  "OOT-SAR-009": "/assets/eid/eid-folded-silks.jpg",
  "OOT-SAR-021": "/assets/products/jamdani-saree-clean.jpg",
  "OOT-SAR-026": "/assets/eid/eid-folded-silks.jpg",
  "OOT-SAR-031": "/assets/products/crimson-khadi-saree-hd.jpg",
  "OOT-SAR-034": "/assets/eid/eid-folded-silks.jpg",
  "OOT-SAR-038": "/assets/products/jamdani-saree-clean.jpg",

  // Blazers & Suits (Men)
  "OOT-BLZ-003": "/assets/products/midnight-double-breasted-blazer-hd.jpg",
  "OOT-SUT-010": "/assets/products/midnight-double-breasted-blazer-hd.jpg",
  "OOT-BLZ-023": "/assets/products/midnight-double-breasted-blazer-hd.jpg",
  "OOT-BLZ-036": "/assets/products/midnight-double-breasted-blazer-hd.jpg",
  "OOT-BLZ-042": "/assets/products/midnight-double-breasted-blazer-hd.jpg",

  // Three-Piece & Salwar Kameez (Women)
  "OOT-TRP-004": "/assets/products/tangail-cotton-suit.png",
  "OOT-SLW-018": "/assets/products/tangail-cotton-suit.png",
  "OOT-TRP-024": "/assets/products/tangail-cotton-suit.png",
  "OOT-TRP-032": "/assets/products/layered-muslin-angrakha-hd.jpg",

  // Kurtis (Women)
  "OOT-KUR-017": "/assets/eid/nocturne-garment-clean.jpg",
  "OOT-KUR-033": "/assets/eid/nocturne-garment-clean.jpg",

  // Lehengas (Women)
  "OOT-LHN-013": "/assets/products/botanical-jamdani-lehenga-hd.jpg",
  "OOT-LHN-029": "/assets/products/botanical-jamdani-lehenga-hd.jpg",
  "OOT-LHN-037": "/assets/products/botanical-jamdani-lehenga-hd.jpg",

  // Shirts (Men)
  "OOT-SHT-007": "/assets/products/mandarin-cotton-everyday-shirt-hd.jpg",
  "OOT-SHT-012": "/assets/products/atelier-linen-overshirt-hd.jpg",
  "OOT-SHT-022": "/assets/products/pleated-bib-tuxedo-shirt-hd.jpg",
  "OOT-SHT-028": "/assets/products/band-collar-indigo-khadi-shirt-hd.jpg",
  "OOT-SHT-041": "/assets/products/mandarin-cotton-shirt-hd.jpg",
  "OOT-SHT-044": "/assets/products/atelier-linen-overshirt-hd.jpg",

  // Pants & Trousers (Men)
  "OOT-PNT-008": "/assets/products/tailored-gurkha-trousers-hd.jpg",
  "OOT-PNT-020": "/assets/products/tailored-gurkha-trousers-hd.jpg",
  "OOT-PNT-027": "/assets/products/tailored-gurkha-trousers-hd.jpg",
  "OOT-PNT-035": "/assets/products/tailored-gurkha-trousers-hd.jpg",
  "OOT-PNT-043": "/assets/products/tailored-gurkha-trousers-hd.jpg",

  // Kids Collection
  "OOT-KID-015": "/assets/products/boys-olive-khadi-panjabi-hd.jpg",
  "OOT-KID-016": "/assets/products/girls-fine-chanderi-kurti-hd.jpg",
  "OOT-KID-045": "/assets/products/boys-olive-khadi-panjabi-hd.jpg",
  "OOT-KID-046": "/assets/products/girls-fine-chanderi-kurti-hd.jpg",
  "OOT-KID-047": "/assets/products/boys-olive-khadi-panjabi-hd.jpg",
  "OOT-KID-048": "/assets/products/girls-fine-chanderi-kurti-hd.jpg",
  "OOT-KID-049": "/assets/products/boys-olive-khadi-panjabi-hd.jpg",
  "OOT-KID-050": "/assets/products/girls-fine-chanderi-kurti-hd.jpg"
};

export function ProductCard({
  product,
  onQuickAdd,
  onToggleWishlist,
  isWishlisted: propIsWishlisted,
  showPrice = false,
}: ProductCardProps) {
  const { toggleWishlist: contextToggleWishlist, isWishlisted: contextIsWishlisted } = useWishlist();
  const isWishlisted =
    propIsWishlisted !== undefined ? propIsWishlisted : contextIsWishlisted(product.id);
  const [popping, setPopping] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [currentImgSrc, setCurrentImgSrc] = useState(
    PRODUCT_IMAGE_MAP[product.id] ||
    product.images?.hero_flatlay ||
    PRODUCT_IMAGE_MAP["OOT-PAN-001"]
  );

  React.useEffect(() => {
    setCurrentImgSrc(
      PRODUCT_IMAGE_MAP[product.id] ||
      product.images?.hero_flatlay ||
      PRODUCT_IMAGE_MAP["OOT-PAN-001"]
    );
  }, [product.id, product.images]);

  const handleHeartClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPopping(true);
    setTimeout(() => setPopping(false), 400);
    if (onToggleWishlist) {
      onToggleWishlist(product);
    } else {
      contextToggleWishlist(product);
    }
  };

  const discountPercent =
    product.original_price_bdt && product.original_price_bdt > product.price_bdt
      ? Math.round(
          ((product.original_price_bdt - product.price_bdt) / product.original_price_bdt) * 100
        )
      : null;

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ duration: 0.35, ease: [0.25, 1, 0.5, 1] }}
      className="group flex flex-col relative select-none"
    >
      {/* Media Box - Structured 3:4 quiet luxury aspect ratio, Garment Only */}
      <div className="relative w-full aspect-[3/4] bg-[#f6f3ee] overflow-hidden mb-3.5 cursor-pointer rounded-none border border-transparent group-hover:border-[#c3c8c2]/50 group-hover:shadow-md transition-all duration-500 ease-out">
        {/* Placeholder skeleton while loading */}
        {!imageLoaded && (
          <div className="absolute inset-0 bg-[#ebe8e3] animate-pulse" />
        )}

        <Link href={`/products/${product.id}`} className="absolute inset-0 z-0">
          <Image
            src={currentImgSrc}
            alt={product.name}
            fill
            unoptimized
            onLoad={() => setImageLoaded(true)}
            onError={() => {
              setCurrentImgSrc(PRODUCT_IMAGE_MAP["OOT-PAN-001"]);
              setImageLoaded(true);
            }}
            className={`object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105 ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        </Link>

        {/* Badge */}
        {product.badge && (
          <span
            className={`absolute top-3 left-3 px-2.5 py-1 text-[10px] uppercase font-semibold tracking-widest z-10 pointer-events-none ${
              product.badge === "LIMITED"
                ? "bg-[#243329] text-white"
                : product.badge === "EXCLUSIVE"
                ? "bg-[#755a21] text-white"
                : "bg-[#fcf9f4]/95 text-[#1c1c19] backdrop-blur-sm shadow-sm"
            }`}
          >
            {product.badge}
          </span>
        )}

        {/* Top-Right Corner: Discount Token with Luxury Gold Border & Shimmer */}
        {discountPercent ? (
          <div className="absolute top-3 right-3 z-20 pointer-events-none">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#243329]/95 text-[#fed892] border border-[#755a21]/50 shadow-md backdrop-blur-md text-[10px] uppercase font-bold tracking-widest">
              <Tag className="w-2.5 h-2.5 text-[#fed892]" />
              <span>-{discountPercent}%</span>
            </span>
          </div>
        ) : null}

        {/* Wishlist Button with Lucide Heart & Spring Micro-interaction */}
        <motion.button
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.88 }}
          transition={{ type: "spring", stiffness: 400, damping: 17 }}
          type="button"
          aria-label={`Save ${product.name} to wishlist`}
          onClick={handleHeartClick}
          className={`wishlist-btn absolute ${
            discountPercent ? "top-11" : "top-3"
          } right-3 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-sm shadow-sm transition-colors duration-200 cursor-pointer z-20 ${
            popping ? "heart-pop" : ""
          } ${
            isWishlisted
              ? "bg-[#fcf9f4] text-[#755a21]"
              : "bg-[#fcf9f4]/90 text-[#434844] hover:text-[#1c1c19]"
          }`}
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isWishlisted
                ? "fill-[#755a21] text-[#755a21]"
                : "text-[#434844] hover:text-[#1c1c19]"
            }`}
          />
        </motion.button>

        {/* Hover Action Drawer: View Details on hover & Quick Add */}
        <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3 bg-gradient-to-t from-black/70 via-black/30 to-transparent translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 flex items-center gap-2 justify-center z-20">
          <Link
            href={`/products/${product.id}`}
            className="flex-1 bg-[#fcf9f4]/95 hover:bg-[#fcf9f4] text-[#1c1c19] text-[11px] uppercase tracking-wider py-2.5 px-3 flex items-center justify-center gap-1.5 backdrop-blur-sm shadow transition-colors active:scale-95 font-medium cursor-pointer text-center"
          >
            <Eye className="w-3.5 h-3.5 text-[#243329]" />
            <span>View Details</span>
          </Link>
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            type="button"
            aria-label={`Quick add ${product.name} to bag`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickAdd?.(product);
            }}
            className="w-10 h-10 bg-[#243329] hover:bg-[#1a261e] text-white flex items-center justify-center backdrop-blur-sm shadow transition-colors cursor-pointer flex-shrink-0"
            title="Quick Add to Bag"
          >
            <ShoppingBag className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Meta Information */}
      <div className="flex flex-col">
        <Link href={`/products/${product.id}`} className="group-hover:text-[#755a21] transition-colors">
          <h3 className="font-serif text-lg sm:text-xl text-[#1c1c19] group-hover:text-[#755a21] transition-colors leading-snug">
            {product.name}
          </h3>
        </Link>
        {showPrice && (
          <div className="flex items-center gap-2 mt-1">
            <p className="text-sm font-medium text-[#1c1c19]">
              {formatPriceBDT(product.price_bdt)}
            </p>
            {product.original_price_bdt && (
              <p className="text-xs text-[#737873] line-through">
                {formatPriceBDT(product.original_price_bdt)}
              </p>
            )}
          </div>
        )}
        {product.subtitle_or_tagline && (
          <p className="text-[11px] text-[#434844] mt-0.5 tracking-wide line-clamp-1">
            {product.subtitle_or_tagline}
          </p>
        )}
      </div>
    </motion.article>
  );
}
