"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  User,
  ShoppingBag,
  Package,
  Truck,
  RotateCcw,
  CheckCircle2,
  Clock,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  MapPin,
  Phone,
  Mail,
  Lock,
  ArrowRight,
  ExternalLink,
  AlertCircle,
  FileText,
} from "lucide-react";
import { SiteHeader } from "../../components/site-header";
import { SiteFooter } from "../../components/site-footer";
import { useAuth } from "../../lib/auth-context";
import { useCart, type PlacedOrder } from "../../lib/cart-context";
import { formatPriceBDT } from "../../lib/products";
import { PRODUCT_IMAGE_MAP } from "../../components/product-card";

export interface BespokeExchangeTicket {
  id: string;
  orderId: string;
  productName: string;
  currentSize: string;
  requestedSize: string;
  reason: string;
  customAdjustments?: string;
  status: "Pending Tailor Review" | "Tailor Approved" | "Replacement Dispatched";
  submittedAt: string;
}

const DEFAULT_PATRON_ORDERS: PlacedOrder[] = [
  {
    orderId: "OOT-91482",
    createdAt: "Nov 28, 2026",
    subtotal: 8990,
    shippingFee: 0,
    giftWrapFee: 350,
    total: 9340,
    status: "Artisan Preparing",
    estimatedDelivery: "Dec 1 - Dec 3, 2026",
    checkout: {
      fullName: "Atelier Patron",
      email: "patron@example.com",
      phone: "+880 1711-892301",
      address: "House 14, Road 71, Gulshan-2",
      city: "Dhaka",
      district: "Dhaka",
      postalCode: "1212",
      giftWrap: true,
      bespokeTailoringNotes: "Sleeve length adjusted to 33.5 inches for festive wedding wear.",
      paymentMethod: "cod",
    },
    items: [
      {
        id: "OOT-PAN-001",
        size: "42 (L)",
        color: "Ivory",
        quantity: 1,
        addedAt: new Date().toISOString(),
        product: {
          id: "OOT-PAN-001",
          name: "Embroidered Ivory Panjabi",
          subtitle_or_tagline: "Hand-Spun Khadi Heritage",
          category: "Panjabi",
          collection: "Heritage Festive Edit",
          gender: "Men",
          price_bdt: 2490,
          original_price_bdt: 3200,
          badge: "NEW",
          description: "Pristine handloom khadi cotton.",
          fabric: "Hand-spun Khadi Cotton",
          craft_technique: "Kantha Needlework",
          colors: [{ name: "Ivory", hex: "#fcf9f4", is_default: true }],
          sizes: ["38", "40", "42", "44"],
          stock_status: "In Stock",
          images: {
            hero_flatlay: "/assets/products/jamdani-saree-clean.jpg",
            hanging_view: "/assets/products/jamdani-saree-clean.jpg",
            fabric_macro_detail: "/assets/eid/eid-muslin-detail.jpg",
            back_view: "/assets/products/jamdani-saree-clean.jpg",
            folded_view: "/assets/eid/eid-folded-silks.jpg",
          },
          has_3d_view: true,
          has_virtual_try_on: true,
          avatar_preview_id: "preview_mannequin",
          fit_recommendation: "True to size.",
        },
      },
      {
        id: "OOT-BLZ-003",
        size: "40",
        color: "Midnight Blue",
        quantity: 1,
        addedAt: new Date().toISOString(),
        product: {
          id: "OOT-BLZ-003",
          name: "Midnight Double-Breasted Wool Blazer",
          subtitle_or_tagline: "Atelier Tailoring",
          category: "Blazer",
          collection: "Formal Capsule",
          gender: "Men",
          price_bdt: 6500,
          original_price_bdt: null,
          badge: "EXCLUSIVE",
          description: "Structured wool blazer.",
          fabric: "Super 120s Fine Wool",
          craft_technique: "Bespoke Sartorial Tailoring",
          colors: [{ name: "Midnight Blue", hex: "#1a2530", is_default: true }],
          sizes: ["38", "40", "42", "44"],
          stock_status: "In Stock",
          images: {
            hero_flatlay: "/assets/products/jamdani-saree-clean.jpg",
            hanging_view: "/assets/products/jamdani-saree-clean.jpg",
            fabric_macro_detail: "/assets/eid/eid-muslin-detail.jpg",
            back_view: "/assets/products/jamdani-saree-clean.jpg",
            folded_view: "/assets/eid/eid-folded-silks.jpg",
          },
          has_3d_view: true,
          has_virtual_try_on: true,
          avatar_preview_id: "preview_mannequin",
          fit_recommendation: "Structured fit.",
        },
      },
    ],
  },
];

const DEFAULT_EXCHANGES: BespokeExchangeTicket[] = [
  {
    id: "EXC-1092",
    orderId: "OOT-91482",
    productName: "Embroidered Ivory Panjabi",
    currentSize: "42 (L)",
    requestedSize: "40 (M)",
    reason: "Shoulder chest circumference slightly loose; requesting 1-inch tailored contour.",
    customAdjustments: "Reduce chest ease by 1.5 inches; keep length at 42 inches.",
    status: "Tailor Approved",
    submittedAt: "Nov 28, 2026",
  },
];

export default function CustomerAccountPage() {
  const { user, isAuthenticated, openAuthModal, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"orders" | "exchanges" | "address">("orders");
  const [orders, setOrders] = useState<PlacedOrder[]>(DEFAULT_PATRON_ORDERS);
  const [exchanges, setExchanges] = useState<BespokeExchangeTicket[]>(DEFAULT_EXCHANGES);

  // Exchange modal state
  const [isExchangeModalOpen, setIsExchangeModalOpen] = useState(false);
  const [exchangeOrderId, setExchangeOrderId] = useState("");
  const [exchangeItemName, setExchangeItemName] = useState("");
  const [exchangeCurrentSize, setExchangeCurrentSize] = useState("");
  const [exchangeNewSize, setExchangeNewSize] = useState("40 (M)");
  const [exchangeReason, setExchangeReason] = useState("");
  const [exchangeNotes, setExchangeNotes] = useState("");

  // Load orders from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem("ootfy_all_orders_v1");
      if (stored) {
        const parsed: PlacedOrder[] = JSON.parse(stored);
        if (parsed.length > 0) {
          setOrders(parsed);
        }
      }
      const storedExchanges = localStorage.getItem("ootfy_bespoke_exchanges_v1");
      if (storedExchanges) {
        setExchanges(JSON.parse(storedExchanges));
      }
    } catch {}
  }, []);

  const handleOpenExchange = (order: PlacedOrder, item: PlacedOrder["items"][0]) => {
    setExchangeOrderId(order.orderId);
    setExchangeItemName(item.product.name);
    setExchangeCurrentSize(item.size);
    setExchangeNewSize(item.size === "42 (L)" ? "40 (M)" : "42 (L)");
    setIsExchangeModalOpen(true);
  };

  const handleSubmitExchange = (e: React.FormEvent) => {
    e.preventDefault();
    const newTicket: BespokeExchangeTicket = {
      id: `EXC-${Math.floor(1000 + Math.random() * 9000)}`,
      orderId: exchangeOrderId,
      productName: exchangeItemName,
      currentSize: exchangeCurrentSize,
      requestedSize: exchangeNewSize,
      reason: exchangeReason || "Size adjustment for refined drape",
      customAdjustments: exchangeNotes,
      status: "Pending Tailor Review",
      submittedAt: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };

    const nextExchanges = [newTicket, ...exchanges];
    setExchanges(nextExchanges);
    try {
      localStorage.setItem("ootfy_bespoke_exchanges_v1", JSON.stringify(nextExchanges));
    } catch {}

    setIsExchangeModalOpen(false);
    setActiveTab("exchanges");
  };

  return (
    <div className="w-full min-h-screen bg-[#fcf9f4] text-[#1c1c19] flex flex-col font-sans selection:bg-[#fed892] selection:text-[#785d24]">
      <SiteHeader />

      {!isAuthenticated ? (
        <main className="w-full flex-1 pt-32 pb-20 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-[#f6f3ee] border border-[#c3c8c2]/70 shadow-2xl p-8 sm:p-10 text-center">
            <div className="w-14 h-14 rounded-full bg-[#243329] text-[#fed892] flex items-center justify-center mx-auto mb-4 shadow">
              <Lock className="w-6 h-6" />
            </div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#755a21] font-semibold block mb-1">
              OOTFY ATELIER PATRON PORTAL
            </span>
            <h1 className="font-serif text-2xl sm:text-3xl text-[#1c1c19] tracking-tight mb-2">
              Patron Access Required
            </h1>
            <p className="text-xs text-[#5a605b] leading-relaxed mb-6">
              Sign in to inspect your handloom orders, live courier tracking, bespoke sizing tickets, and exclusive patron benefits.
            </p>
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => openAuthModal("Sign in to access your personal Atelier orders")}
                className="w-full py-3.5 bg-[#243329] hover:bg-[#1a261e] text-white text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer shadow"
              >
                <span>Sign In as Atelier Patron</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                href="/shop"
                className="w-full py-3 bg-white hover:bg-[#ebe8e3] text-[#434844] text-xs uppercase tracking-widest font-medium flex items-center justify-center transition-all border border-[#c3c8c2]/50 block"
              >
                Explore Atelier Catalog
              </Link>
            </div>
          </div>
        </main>
      ) : (
        <main className="w-full flex-1 pt-24 sm:pt-28 pb-16">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-8">
            {/* Breadcrumb Navigation */}
            <nav className="flex items-center gap-2 text-xs uppercase tracking-widest text-[#737873] mb-6">
              <Link href="/" className="hover:text-[#1c1c19] transition-colors">
                Home
              </Link>
              <ChevronRight className="w-3.5 h-3.5 text-[#c3c8c2]" />
              <span className="text-[#1c1c19] font-medium">Patron Portal</span>
            </nav>

            {/* Patron Profile Hero Banner */}
            <div className="bg-[#f6f3ee] border border-[#c3c8c2]/60 p-6 sm:p-8 rounded-lg mb-8 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-full bg-[#243329] text-[#fed892] border-2 border-[#755a21] flex items-center justify-center font-serif text-2xl font-semibold shadow-inner">
                    {user?.fullName.charAt(0).toUpperCase() || "P"}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="font-serif text-2xl sm:text-3xl text-[#1c1c19] font-semibold">
                        {user?.fullName}
                      </h1>
                      <span className="px-2.5 py-0.5 bg-[#755a21] text-white text-[9px] uppercase tracking-widest font-semibold rounded-full shadow-sm">
                        VIP Patron
                      </span>
                    </div>
                    <p className="text-xs text-[#737873] mt-0.5">{user?.email}</p>
                    <p className="text-[11px] text-[#755a21] font-medium mt-1 flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Complimentary Handloom Shipping & 7-Day Bespoke Exchanges Active</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Link
                    href="/shop"
                    className="px-4 py-2.5 bg-[#243329] hover:bg-[#1a261e] text-white text-xs uppercase tracking-widest font-semibold rounded transition-colors"
                  >
                    Atelier Shop
                  </Link>
                  <button
                    type="button"
                    onClick={logout}
                    className="px-4 py-2.5 bg-white hover:bg-[#ebe8e3] text-[#434844] hover:text-red-700 text-xs uppercase tracking-widest font-semibold rounded border border-[#c3c8c2] transition-colors cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            </div>

            {/* Tabs Navigation */}
            <div className="flex items-center gap-2 border-b border-[#c3c8c2]/40 pb-3 mb-8">
              <button
                type="button"
                onClick={() => setActiveTab("orders")}
                className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded transition-all cursor-pointer ${
                  activeTab === "orders"
                    ? "bg-[#243329] text-white shadow-sm"
                    : "text-[#5a605b] hover:text-[#1c1c19] hover:bg-[#ebe8e3]"
                }`}
              >
                My Atelier Orders ({orders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("exchanges")}
                className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded transition-all cursor-pointer ${
                  activeTab === "exchanges"
                    ? "bg-[#243329] text-white shadow-sm"
                    : "text-[#5a605b] hover:text-[#1c1c19] hover:bg-[#ebe8e3]"
                }`}
              >
                Bespoke Exchanges ({exchanges.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("address")}
                className={`px-4 py-2 text-xs uppercase tracking-wider font-semibold rounded transition-all cursor-pointer ${
                  activeTab === "address"
                    ? "bg-[#243329] text-white shadow-sm"
                    : "text-[#5a605b] hover:text-[#1c1c19] hover:bg-[#ebe8e3]"
                }`}
              >
                Patron Address & Benefits
              </button>
            </div>

            {/* TAB 1: MY ATELIER ORDERS */}
            {activeTab === "orders" && (
              <div className="space-y-8 animate-fadeIn">
                {orders.map((order) => (
                  <div
                    key={order.orderId}
                    className="bg-[#f6f3ee] border border-[#c3c8c2]/60 rounded-lg p-6 sm:p-8 shadow-sm space-y-6"
                  >
                    {/* Order Top Bar */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#c3c8c2]/40">
                      <div>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-base font-bold text-[#1c1c19]">
                            {order.orderId}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded text-[10px] uppercase font-semibold ${
                              order.status === "Delivered"
                                ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                                : order.status === "Dispatched"
                                ? "bg-purple-100 text-purple-800 border border-purple-300"
                                : "bg-blue-100 text-blue-800 border border-blue-300"
                            }`}
                          >
                            {order.status}
                          </span>
                          {order.giftWrapFee > 0 && (
                            <span className="px-2 py-0.5 bg-[#755a21] text-white text-[9px] uppercase font-semibold rounded">
                              Signature Gift Box
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-[#737873] mt-1">
                          Placed on {order.createdAt} · Estimated Delivery: {order.estimatedDelivery}
                        </p>
                      </div>

                      <div className="text-left sm:text-right">
                        <span className="font-serif text-xl font-bold text-[#1c1c19]">
                          {formatPriceBDT(order.total)}
                        </span>
                        <p className="text-[11px] text-[#737873]">
                          {order.checkout.paymentMethod.toUpperCase()} · Free Courier Delivery
                        </p>
                      </div>
                    </div>

                    {/* Interactive 4-Step Order Progress Tracker */}
                    <div className="py-2">
                      <p className="text-[10px] uppercase tracking-wider text-[#755a21] font-semibold mb-3">
                        Atelier Fulfillment Progress
                      </p>
                      <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-full bg-emerald-700 text-white flex items-center justify-center font-bold mb-1 shadow-sm">
                            ✓
                          </div>
                          <span className="font-medium text-[#1c1c19]">Confirmed</span>
                        </div>

                        <div className="flex flex-col items-center">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mb-1 shadow-sm ${
                              order.status === "Artisan Preparing" ||
                              order.status === "Dispatched" ||
                              order.status === "Delivered"
                                ? "bg-emerald-700 text-white"
                                : "bg-[#ebe8e3] text-[#737873]"
                            }`}
                          >
                            {order.status === "Artisan Preparing" ? (
                              <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                            ) : (
                              "✓"
                            )}
                          </div>
                          <span className="font-medium text-[#1c1c19]">Artisan Preparing</span>
                        </div>

                        <div className="flex flex-col items-center">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mb-1 shadow-sm ${
                              order.status === "Dispatched" || order.status === "Delivered"
                                ? "bg-emerald-700 text-white"
                                : "bg-[#ebe8e3] text-[#737873]"
                            }`}
                          >
                            {order.status === "Dispatched" ? (
                              <Truck className="w-4 h-4 text-white" />
                            ) : order.status === "Delivered" ? (
                              "✓"
                            ) : (
                              "3"
                            )}
                          </div>
                          <span className="font-medium text-[#1c1c19]">Dispatched</span>
                        </div>

                        <div className="flex flex-col items-center">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mb-1 shadow-sm ${
                              order.status === "Delivered"
                                ? "bg-emerald-700 text-white"
                                : "bg-[#ebe8e3] text-[#737873]"
                            }`}
                          >
                            {order.status === "Delivered" ? "✓" : "4"}
                          </div>
                          <span className="font-medium text-[#1c1c19]">Delivered</span>
                        </div>
                      </div>
                    </div>

                    {/* Order Items Breakdown */}
                    <div className="space-y-4 pt-2">
                      <p className="text-[10px] uppercase tracking-wider text-[#737873] font-semibold">
                        Masterworks in this Dispatch ({order.items.length})
                      </p>
                      <div className="divide-y divide-[#c3c8c2]/30">
                        {order.items.map((item, idx) => {
                          const img =
                            PRODUCT_IMAGE_MAP[item.product.id] ||
                            item.product.images?.hero_flatlay ||
                            "/assets/products/jamdani-saree-clean.jpg";

                          return (
                            <div
                              key={idx}
                              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div className="flex items-center gap-4">
                                <div className="relative w-14 h-16 bg-white border border-[#c3c8c2]/50 rounded overflow-hidden shrink-0">
                                  <Image
                                    src={img}
                                    alt={item.product.name}
                                    fill
                                    unoptimized
                                    className="object-cover"
                                  />
                                </div>
                                <div>
                                  <Link
                                    href={`/products/${item.product.id}`}
                                    className="font-serif text-base font-semibold text-[#1c1c19] hover:underline"
                                  >
                                    {item.product.name}
                                  </Link>
                                  <p className="text-xs text-[#737873] mt-0.5">
                                    Size: <span className="font-semibold text-[#1c1c19]">{item.size}</span> · Color: {item.color} (Qty: {item.quantity})
                                  </p>
                                  <p className="text-[11px] text-[#755a21] font-mono mt-0.5">
                                    {item.product.fabric}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-3 self-end sm:self-center">
                                <span className="font-serif text-sm font-semibold text-[#1c1c19]">
                                  {formatPriceBDT(item.product.price_bdt * item.quantity)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleOpenExchange(order, item)}
                                  className="px-3 py-1.5 bg-white hover:bg-[#243329] hover:text-white text-xs uppercase tracking-wider font-semibold border border-[#c3c8c2] rounded transition-colors cursor-pointer flex items-center gap-1.5"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>Exchange Size</span>
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Delivery & Bespoke Notes */}
                    <div className="p-4 bg-white border border-[#c3c8c2]/50 rounded text-xs space-y-2">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-[#755a21] shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-[#1c1c19]">Courier Delivery Destination</p>
                          <p className="text-[#5a605b]">{order.checkout.address}, {order.checkout.city} - {order.checkout.postalCode}</p>
                          <p className="text-[#737873] mt-0.5">Recipient: {order.checkout.fullName} ({order.checkout.phone})</p>
                        </div>
                      </div>
                      {order.checkout.bespokeTailoringNotes && (
                        <div className="pt-2 border-t border-[#c3c8c2]/30 flex items-start gap-2 text-amber-900">
                          <FileText className="w-4 h-4 text-[#755a21] shrink-0 mt-0.5" />
                          <div>
                            <p className="font-semibold text-[#755a21]">Bespoke Tailoring Instructions</p>
                            <p className="text-xs">{order.checkout.bespokeTailoringNotes}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 2: BESPOKE SIZE EXCHANGES */}
            {activeTab === "exchanges" && (
              <div className="space-y-6 animate-fadeIn">
                <div className="bg-[#f6f3ee] border border-[#c3c8c2]/60 p-6 rounded-lg">
                  <div className="flex items-center gap-2 text-[#755a21] mb-2">
                    <ShieldCheck className="w-5 h-5" />
                    <h2 className="font-serif text-lg font-semibold text-[#1c1c19]">
                      7-Day Complimentary Bespoke Exchange Policy
                    </h2>
                  </div>
                  <p className="text-xs text-[#5a605b] leading-relaxed">
                    At OOTFY Atelier, perfect drape is our solemn promise. If your handloom piece requires chest ease, sleeve adjustment, or an alternate size, submit a ticket within 7 days of delivery. Our master tailors will prepare an adjusted replacement piece at zero additional shipping cost.
                  </p>
                </div>

                <div className="space-y-4">
                  {exchanges.map((ticket) => (
                    <div
                      key={ticket.id}
                      className="bg-[#f6f3ee] border border-[#c3c8c2]/60 p-5 rounded-lg space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#c3c8c2]/40">
                        <div>
                          <span className="font-mono text-xs font-bold text-[#755a21]">{ticket.id}</span>
                          <h3 className="font-serif text-base font-semibold text-[#1c1c19]">
                            {ticket.productName}
                          </h3>
                          <p className="text-xs text-[#737873]">Order Ref: {ticket.orderId} · Submitted: {ticket.submittedAt}</p>
                        </div>
                        <span
                          className={`px-3 py-1 text-xs uppercase font-semibold rounded self-start sm:self-auto ${
                            ticket.status === "Tailor Approved"
                              ? "bg-emerald-100 text-emerald-800 border border-emerald-300"
                              : "bg-blue-100 text-blue-800 border border-blue-300"
                          }`}
                        >
                          {ticket.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                        <div className="p-3 bg-white rounded border border-[#c3c8c2]/40">
                          <p className="text-[10px] uppercase tracking-wider text-[#737873]">Size Transition</p>
                          <p className="text-sm font-semibold text-[#1c1c19] mt-0.5">
                            {ticket.currentSize} ➔ <span className="text-[#755a21]">{ticket.requestedSize}</span>
                          </p>
                          <p className="text-xs text-[#5a605b] mt-1">{ticket.reason}</p>
                        </div>

                        {ticket.customAdjustments && (
                          <div className="p-3 bg-white rounded border border-[#c3c8c2]/40">
                            <p className="text-[10px] uppercase tracking-wider text-[#737873]">Tailor Adjustment Notes</p>
                            <p className="text-xs text-[#1c1c19] mt-1">{ticket.customAdjustments}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: PATRON PROFILE & VIP ADDRESS */}
            {activeTab === "address" && (
              <div className="max-w-2xl bg-[#f6f3ee] border border-[#c3c8c2]/60 p-6 sm:p-8 rounded-lg space-y-6 animate-fadeIn">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-[#755a21] font-semibold">
                    PATRON PRIVILEGES
                  </span>
                  <h2 className="font-serif text-2xl text-[#1c1c19] mt-1">Saved Atelier Destination</h2>
                  <p className="text-xs text-[#737873] mt-1">
                    Your verified Dhaka address for expedited handloom delivery.
                  </p>
                </div>

                <div className="p-4 bg-white border border-[#c3c8c2]/50 rounded space-y-2 text-xs">
                  <div className="flex justify-between items-center pb-2 border-b border-[#c3c8c2]/30">
                    <span className="font-bold text-[#1c1c19]">Default Luxury Delivery Address</span>
                    <span className="text-[10px] uppercase px-2 py-0.5 bg-[#243329] text-white rounded font-semibold">
                      Primary
                    </span>
                  </div>
                  <p className="text-sm font-semibold text-[#1c1c19]">{user?.fullName}</p>
                  <p className="text-[#5a605b]">House 14, Road 71, Gulshan-2, Dhaka 1212</p>
                  <p className="text-[#737873] font-mono">Mobile: +880 1711-892301</p>
                </div>

                <div className="p-4 bg-[#755a21]/10 border border-[#755a21]/30 rounded text-xs space-y-2">
                  <p className="font-bold uppercase tracking-wider text-[#755a21]">Active VIP Privileges:</p>
                  <ul className="space-y-1.5 text-[#5a605b]">
                    <li>✓ Complimentary delivery across all 64 districts in Bangladesh</li>
                    <li>✓ 7-Day bespoke size replacement with free return pickup</li>
                    <li>✓ Priority invite to Eid Jamdani & Rajshahi Silk capsule previews</li>
                    <li>✓ Direct phone line to Dhaka master concierges</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </main>
      )}

      {/* Modal: Request Bespoke Size Exchange */}
      {isExchangeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg bg-[#fcf9f4] border border-[#c3c8c2]/80 p-6 sm:p-8 rounded-lg shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-[#c3c8c2]/40 mb-4">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#755a21] font-semibold">
                  7-Day Complimentary Exchange
                </span>
                <h3 className="font-serif text-xl text-[#1c1c19] font-semibold mt-0.5">
                  Request Size Replacement
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsExchangeModalOpen(false)}
                className="w-8 h-8 rounded-full bg-[#f6f3ee] flex items-center justify-center text-[#737873] hover:text-[#1c1c19] cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmitExchange} className="space-y-4 text-xs">
              <div className="p-3 bg-[#f6f3ee] border border-[#c3c8c2]/40 rounded">
                <p className="text-[10px] uppercase text-[#737873]">Selected Garment</p>
                <p className="font-serif text-base font-semibold text-[#1c1c19]">{exchangeItemName}</p>
                <p className="text-xs text-[#755a21] mt-0.5">
                  Order: {exchangeOrderId} · Current Size: <strong>{exchangeCurrentSize}</strong>
                </p>
              </div>

              <div>
                <label className="block text-[#1c1c19] font-medium mb-1">
                  Target Replacement Size *
                </label>
                <select
                  value={exchangeNewSize}
                  onChange={(e) => setExchangeNewSize(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#c3c8c2] text-xs focus:outline-none focus:border-[#243329]"
                >
                  <option value="38 (S)">38 (S) — Tailored Slim Contour</option>
                  <option value="40 (M)">40 (M) — Regular Balanced Drape</option>
                  <option value="42 (L)">42 (L) — Generous Classical Fit</option>
                  <option value="44 (XL)">44 (XL) — Relaxed Sartorial Drape</option>
                  <option value="46 (XXL)">46 (XXL) — Custom Grand Cut</option>
                </select>
              </div>

              <div>
                <label className="block text-[#1c1c19] font-medium mb-1">
                  Reason for Exchange *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Chest fits tight across shoulders; requesting 1 size larger"
                  value={exchangeReason}
                  onChange={(e) => setExchangeReason(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#c3c8c2] text-xs focus:outline-none focus:border-[#243329]"
                />
              </div>

              <div>
                <label className="block text-[#1c1c19] font-medium mb-1">
                  Custom Tailor Adjustment Notes (Optional)
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Shorten sleeve length by 1 inch, keep chest room comfortable"
                  value={exchangeNotes}
                  onChange={(e) => setExchangeNotes(e.target.value)}
                  className="w-full p-2.5 bg-white border border-[#c3c8c2] text-xs focus:outline-none focus:border-[#243329]"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsExchangeModalOpen(false)}
                  className="px-4 py-2 bg-[#ebe8e3] text-[#434844] rounded text-xs uppercase tracking-wider font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#243329] hover:bg-[#1a261e] text-white rounded text-xs uppercase tracking-wider font-semibold cursor-pointer shadow"
                >
                  Submit Exchange Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <SiteFooter />
    </div>
  );
}
