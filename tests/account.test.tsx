import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import CustomerAccountPage from "../app/account/page";

let mockIsAuthenticated = false;
const mockOpenAuthModal = vi.fn();
const mockLogout = vi.fn();

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/account",
}));

// Mock auth-context
vi.mock("../lib/auth-context", () => ({
  useAuth: () => ({
    user: mockIsAuthenticated
      ? { id: "usr_patron_1", email: "patron@example.com", fullName: "Tanzim Rahman", role: "customer" }
      : null,
    isAuthenticated: mockIsAuthenticated,
    isAdmin: false,
    isLoading: false,
    openAuthModal: mockOpenAuthModal,
    closeAuthModal: vi.fn(),
    login: vi.fn(),
    logout: mockLogout,
    authReason: "",
  }),
}));

describe("Customer Account & Order Tracking Portal", () => {
  beforeEach(() => {
    mockIsAuthenticated = false;
    mockOpenAuthModal.mockClear();
    mockLogout.mockClear();
  });

  it("renders Patron Access Required gate when unauthenticated", () => {
    mockIsAuthenticated = false;

    render(<CustomerAccountPage />);

    expect(screen.getByText("OOTFY ATELIER PATRON PORTAL")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Patron Access Required", level: 1 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Sign In as Atelier Patron/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Sign In as Atelier Patron/i }));
    expect(mockOpenAuthModal).toHaveBeenCalled();
  });

  it("renders Patron Profile, Order Tracking, and Items when authenticated", () => {
    mockIsAuthenticated = true;

    render(<CustomerAccountPage />);

    // Patron Banner
    expect(screen.getByRole("heading", { name: "Tanzim Rahman", level: 1 })).toBeInTheDocument();
    expect(screen.getByText("VIP Patron")).toBeInTheDocument();
    expect(screen.getByText("patron@example.com")).toBeInTheDocument();

    // Order Card
    expect(screen.getByText("OOT-91482")).toBeInTheDocument();
    expect(screen.getAllByText("Artisan Preparing").length).toBeGreaterThan(0);
    expect(screen.getByText("Embroidered Ivory Panjabi")).toBeInTheDocument();
    expect(screen.getByText("Midnight Double-Breasted Wool Blazer")).toBeInTheDocument();

    // 4-step progress tracker
    expect(screen.getByText("Confirmed")).toBeInTheDocument();
    expect(screen.getByText("Dispatched")).toBeInTheDocument();
    expect(screen.getByText("Delivered")).toBeInTheDocument();

    // Exchange Button
    expect(screen.getAllByRole("button", { name: /Exchange Size/i }).length).toBeGreaterThan(0);
  });

  it("allows switching to Bespoke Exchanges tab and opening exchange modal", () => {
    mockIsAuthenticated = true;

    render(<CustomerAccountPage />);

    // Switch tab to Bespoke Exchanges
    const exchangeTab = screen.getByRole("button", { name: /Bespoke Exchanges/i });
    fireEvent.click(exchangeTab);

    expect(screen.getByText("7-Day Complimentary Bespoke Exchange Policy")).toBeInTheDocument();
    expect(screen.getByText("EXC-1092")).toBeInTheDocument();
    expect(screen.getByText("Tailor Approved")).toBeInTheDocument();

    // Switch back to Orders and click Exchange Size
    const ordersTab = screen.getByRole("button", { name: /My Atelier Orders/i });
    fireEvent.click(ordersTab);

    const exchangeBtns = screen.getAllByRole("button", { name: /Exchange Size/i });
    fireEvent.click(exchangeBtns[0]);

    // Modal opens
    expect(screen.getByRole("heading", { name: "Request Size Replacement", level: 3 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Submit Exchange Ticket/i })).toBeInTheDocument();
  });
});
