"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { type OotfyProduct, OOTFY_PRODUCTS } from "./products";

export interface WishlistItem {
  id: string; // product id
  product: OotfyProduct;
  addedAt: string;
}

interface WishlistContextType {
  items: WishlistItem[];
  wishlistIds: Set<string>;
  isWishlistOpen: boolean;
  openWishlist: () => void;
  closeWishlist: () => void;
  toggleWishlist: (product: OotfyProduct) => void;
  addToWishlist: (product: OotfyProduct) => void;
  removeFromWishlist: (productId: string) => void;
  clearWishlist: () => void;
  isWishlisted: (productId: string) => boolean;
  totalCount: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const STORAGE_KEY = "ootfy_atelier_wishlist_v1";

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<WishlistItem[]>([]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          // Re-hydrate with actual product reference if available
          const hydrated: WishlistItem[] = parsed.map((item: any) => {
            const found = OOTFY_PRODUCTS.find((p) => p.id === item.id) || item.product;
            return {
              id: item.id,
              product: found,
              addedAt: item.addedAt || new Date().toISOString(),
            };
          });
          setItems(hydrated);
        }
      }
    } catch {
      // Ignore SSR / localStorage errors
    }
    setIsInitialized(true);
  }, []);

  // Sync to localStorage
  useEffect(() => {
    if (!isInitialized) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore write errors
    }
  }, [items, isInitialized]);

  const wishlistIds = new Set(items.map((item) => item.id));

  const openWishlist = () => setIsWishlistOpen(true);
  const closeWishlist = () => setIsWishlistOpen(false);

  const isWishlisted = (productId: string) => {
    return items.some((item) => item.id === productId);
  };

  const addToWishlist = (product: OotfyProduct) => {
    setItems((prev) => {
      if (prev.some((item) => item.id === product.id)) return prev;
      return [
        {
          id: product.id,
          product,
          addedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const removeFromWishlist = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.id !== productId));
  };

  const toggleWishlist = (product: OotfyProduct) => {
    setItems((prev) => {
      const exists = prev.some((item) => item.id === product.id);
      if (exists) {
        return prev.filter((item) => item.id !== product.id);
      } else {
        return [
          {
            id: product.id,
            product,
            addedAt: new Date().toISOString(),
          },
          ...prev,
        ];
      }
    });
  };

  const clearWishlist = () => {
    setItems([]);
  };

  return (
    <WishlistContext.Provider
      value={{
        items,
        wishlistIds,
        isWishlistOpen,
        openWishlist,
        closeWishlist,
        toggleWishlist,
        addToWishlist,
        removeFromWishlist,
        clearWishlist,
        isWishlisted,
        totalCount: items.length,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    // Return a safe mock object if rendered outside of WishlistProvider
    return {
      items: [],
      wishlistIds: new Set<string>(),
      isWishlistOpen: false,
      openWishlist: () => {},
      closeWishlist: () => {},
      toggleWishlist: () => {},
      addToWishlist: () => {},
      removeFromWishlist: () => {},
      clearWishlist: () => {},
      isWishlisted: () => false,
      totalCount: 0,
    };
  }
  return context;
}
