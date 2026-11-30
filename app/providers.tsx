"use client";

import React, { type ReactNode } from "react";
import { HeroUIProvider } from "@heroui/react";
import { AuthProvider } from "../lib/auth-context";
import { AuthModal } from "../components/auth-modal";
import { CartProvider } from "../lib/cart-context";
import { BagDrawer } from "../components/bag-drawer";
import { WishlistProvider } from "../lib/wishlist-context";
import { WishlistDrawer } from "../components/wishlist-drawer";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <HeroUIProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            {children}
            <BagDrawer />
            <WishlistDrawer />
            <AuthModal />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </HeroUIProvider>
  );
}
