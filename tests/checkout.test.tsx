import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import React from "react";
import CheckoutPage from "../app/checkout/page";
import * as authContext from "../lib/auth-context";
import * as cartContext from "../lib/cart-context";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  usePathname: () => "/checkout",
  useSearchParams: () => new URLSearchParams(),
}));

describe("CheckoutPage Authentication Protection", () => {
  const mockOpenAuthModal = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders Patron Sign-In Required gate when unauthenticated", () => {
    vi.spyOn(authContext, "useAuth").mockReturnValue({
      user: null,
      isAuthenticated: false,
      isAdmin: false,
      isLoading: false,
      isAuthModalOpen: false,
      openAuthModal: mockOpenAuthModal,
      closeAuthModal: vi.fn(),
      login: vi.fn(),
      adminLogin: vi.fn(),
      logout: vi.fn(),
      authReason: "",
    });

    render(<CheckoutPage />);

    expect(screen.getByText("Patron Sign-In Required")).toBeInTheDocument();
    expect(screen.getByText("OOTFY ATELIER CHECKOUT ACCESS")).toBeInTheDocument();

    const signInBtn = screen.getByRole("button", { name: /Sign In as Atelier Patron/i });
    expect(signInBtn).toBeInTheDocument();
    fireEvent.click(signInBtn);
    expect(mockOpenAuthModal).toHaveBeenCalled();
  });

  it("renders Checkout & Dispatch when authenticated and items present", () => {
    vi.spyOn(authContext, "useAuth").mockReturnValue({
      user: {
        id: "usr_123",
        email: "patron@example.com",
        fullName: "Tanzim Rahman",
        role: "customer",
      },
      isAuthenticated: true,
      isAdmin: false,
      isLoading: false,
      isAuthModalOpen: false,
      openAuthModal: mockOpenAuthModal,
      closeAuthModal: vi.fn(),
      login: vi.fn(),
      adminLogin: vi.fn(),
      logout: vi.fn(),
      authReason: "",
    });

    vi.spyOn(cartContext, "useCart").mockReturnValue({
      items: [
        {
          id: "OOT-PAN-001",
          product: {
            id: "OOT-PAN-001",
            name: "Embroidered Ivory Panjabi",
            price_bdt: 2490,
            category: "Panjabi",
            collection: "Atelier Signatures",
            gender: "Men",
            description: "Test description",
            fabric: "Khadi Cotton",
            craft_technique: "Kantha",
            colors: [],
            sizes: ["42"],
            images: {
              hero_flatlay: "/assets/products/ivory-panjabi-embroidered-hd.jpg",
            },
          } as any,
          size: "42",
          color: "Ivory",
          quantity: 1,
          addedAt: new Date().toISOString(),
        },
      ],
      isBagOpen: false,
      openBag: vi.fn(),
      closeBag: vi.fn(),
      addItem: vi.fn(),
      updateQuantity: vi.fn(),
      removeItem: vi.fn(),
      clearCart: vi.fn(),
      totalCount: 1,
      subtotal: 2490,
      shippingFee: 0,
      latestOrder: null,
      setLatestOrder: vi.fn(),
    });

    render(<CheckoutPage />);

    expect(screen.getByText("Atelier Checkout & Dispatch")).toBeInTheDocument();
    expect(screen.getByText(/1\. DELIVERY DETAILS/i)).toBeInTheDocument();
  });
});
