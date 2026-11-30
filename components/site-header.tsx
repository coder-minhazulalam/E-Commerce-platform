"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Heart, ShoppingBag, User, LogOut } from "lucide-react";
import { useCart } from "../lib/cart-context";
import { useAuth } from "../lib/auth-context";
import { useWishlist } from "../lib/wishlist-context";
import { SearchModal } from "./search-modal";

interface SiteHeaderProps {
  wishlistCount?: number;
  cartCount?: number;
  onOpenSearch?: () => void;
  onOpenBag?: () => void;
  onOpenWishlist?: () => void;
}

export function SiteHeader({
  wishlistCount: propWishlistCount,
  cartCount: propCartCount,
  onOpenSearch,
  onOpenBag,
  onOpenWishlist,
}: SiteHeaderProps) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { totalCount, openBag } = useCart();
  const { totalCount: wishlistTotalCount, openWishlist } = useWishlist();
  const { isAuthenticated, user, openAuthModal, logout } = useAuth();

  const handleLogout = () => {
    logout();
    if (
      pathname.startsWith("/checkout") ||
      pathname.startsWith("/account") ||
      pathname.startsWith("/admin")
    ) {
      router.push("/");
    }
  };

  const effectiveCartCount = propCartCount !== undefined ? propCartCount : totalCount;
  const effectiveWishlistCount =
    propWishlistCount !== undefined && propWishlistCount > 0
      ? propWishlistCount
      : wishlistTotalCount;

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleSearchClick = () => {
    if (onOpenSearch) {
      onOpenSearch();
    }
    setIsSearchOpen(true);
  };

  const handleBagClick = () => {
    if (onOpenBag) {
      onOpenBag();
    } else {
      openBag();
    }
  };

  const handleWishlistClick = () => {
    if (onOpenWishlist) {
      onOpenWishlist();
    } else {
      openWishlist();
    }
  };

  const handleAccountClick = () => {
    if (!isAuthenticated) {
      openAuthModal("Sign in to your Atelier patron profile");
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 w-full z-40 transition-all duration-300 ${
          scrolled
            ? "bg-[#fcf9f4]/85 backdrop-blur-2xl shadow-sm border-b border-[#c3c8c2]/40"
            : "bg-[#fcf9f4]/80 backdrop-blur-xl border-b border-white/20"
        }`}
        id="site-header"
      >
        <div className="w-full transition-all duration-300">
          {/* Top Announcement Bar */}
          <div
            className={`h-8 bg-[#f6f3ee]/80 backdrop-blur-md flex items-center justify-center px-4 sm:px-8 border-b border-[#c3c8c2]/30 transition-all duration-300 ${
              scrolled ? "h-0 opacity-0 overflow-hidden" : "h-8 opacity-100"
            }`}
            id="top-announcement-bar"
          >
            <p className="text-[11px] uppercase text-[#434844] tracking-[0.14em] font-medium text-center">
              Complimentary delivery across Bangladesh on orders over ৳5,000
            </p>
          </div>

          {/* Main Nav Bar with luxury Glassmorphism */}
          <div
            className={`h-16 transition-all duration-300 ${
              scrolled ? "bg-[#fcf9f4]/60 backdrop-blur-2xl" : "bg-transparent"
            }`}
            id="main-nav-bar"
          >
            <div className="max-w-[1440px] mx-auto h-full px-6 lg:px-12 flex items-center justify-between">
              {/* Logo */}
              <Link className="flex items-center gap-2 text-[#1c1c19] group" href="/">
                <span className="font-serif text-2xl lg:text-3xl tracking-[0.25em] uppercase text-[#1c1c19] group-hover:opacity-80 transition-opacity font-medium">
                  OOTFY
                </span>
              </Link>

              {/* Navigation Links - Home & Shop Only */}
              <nav className="hidden md:flex items-center gap-8 lg:gap-10" aria-label="Primary navigation">
                <Link
                  href="/"
                  className={`uppercase transition-colors font-medium relative py-1 text-xs tracking-widest ${
                    pathname === "/"
                      ? "text-[#1c1c19] after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1.5px] after:bg-[#243329]"
                      : "text-[#434844] hover:text-[#1c1c19]"
                  }`}
                >
                  Home
                </Link>
                <Link
                  href="/shop"
                  className={`uppercase transition-colors font-medium relative py-1 text-xs tracking-widest ${
                    pathname.startsWith("/shop")
                      ? "text-[#1c1c19] after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[1.5px] after:bg-[#243329]"
                      : "text-[#434844] hover:text-[#1c1c19]"
                  }`}
                >
                  Shop
                </Link>
              </nav>

              {/* Action Icons or Sign In / Register */}
              <div className="flex items-center gap-4 lg:gap-6">
                {!isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => openAuthModal("Sign in or register to access OOTFY Atelier")}
                    className="px-4 py-2 bg-[#243329] hover:bg-[#1a261e] text-[#fed892] hover:text-white text-xs uppercase tracking-widest font-semibold rounded-full border border-[#755a21]/50 shadow-sm transition-all cursor-pointer flex items-center gap-2"
                  >
                    <User className="w-3.5 h-3.5 text-[#fed892]" />
                    <span>Sign In / Register</span>
                  </button>
                ) : (
                  <>
                    {/* Search Button */}
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      aria-label="Search"
                      onClick={handleSearchClick}
                      className="text-[#434844] hover:text-[#1c1c19] flex items-center cursor-pointer p-1.5 rounded-full hover:bg-black/5"
                      type="button"
                    >
                      <Search className="w-5 h-5" />
                    </motion.button>

                    {/* Wishlist Button */}
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      aria-label="Wishlist"
                      onClick={handleWishlistClick}
                      className="text-[#434844] hover:text-[#1c1c19] flex items-center relative cursor-pointer p-1.5 rounded-full hover:bg-black/5"
                      type="button"
                    >
                      <Heart className={`w-5 h-5 ${effectiveWishlistCount > 0 ? "fill-[#755a21]/20 text-[#755a21]" : ""}`} />
                      {effectiveWishlistCount > 0 && (
                        <motion.span
                          key={effectiveWishlistCount}
                          initial={{ scale: 0.6 }}
                          animate={{ scale: 1 }}
                          className="absolute -top-1 -right-1 w-4 h-4 bg-[#755a21] text-[9px] font-bold text-white rounded-full flex items-center justify-center shadow-sm"
                        >
                          {effectiveWishlistCount}
                        </motion.span>
                      )}
                    </motion.button>

                    {/* Bag Button with Framer Motion Bounce */}
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      aria-label="Bag"
                      onClick={handleBagClick}
                      className="text-[#434844] hover:text-[#1c1c19] flex items-center relative cursor-pointer p-1.5 rounded-full hover:bg-black/5"
                      type="button"
                    >
                      <ShoppingBag className="w-5 h-5" />
                      {effectiveCartCount > 0 && (
                        <motion.span
                          key={effectiveCartCount}
                          initial={{ scale: 0.5, y: -2 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={{ type: "spring", stiffness: 500, damping: 15 }}
                          className="absolute -top-1 -right-1 w-4 h-4 bg-[#243329] text-[9px] font-bold text-white rounded-full flex items-center justify-center shadow-sm"
                        >
                          {effectiveCartCount}
                        </motion.span>
                      )}
                    </motion.button>

                    {/* Account / Patron Profile */}
                    <div className="flex items-center gap-2">
                      {user?.role === "admin" && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-1.5 px-3 py-1 bg-[#755a21] hover:bg-[#5c4618] text-white rounded-full text-xs font-semibold cursor-pointer shadow-sm transition-colors"
                        >
                          <span>Console</span>
                        </Link>
                      )}
                      <Link
                        href="/account"
                        className="flex items-center gap-1.5 px-2.5 py-1 bg-[#243329] text-[#fed892] rounded-full text-xs font-medium cursor-pointer shadow-sm hover:opacity-90 transition-opacity"
                        title="My Atelier Account & Orders"
                      >
                        <User className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline max-w-[90px] truncate">{user?.fullName?.split(" ")[0]}</span>
                      </Link>
                      <button
                        type="button"
                        onClick={handleLogout}
                        aria-label="Log Out"
                        title="Log Out"
                        className="p-1.5 text-[#737873] hover:text-red-700 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Embedded Search Modal */}
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
    </>
  );
}
