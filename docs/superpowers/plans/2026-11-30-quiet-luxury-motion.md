# Quiet Luxury Motion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Elevate OOTFY storefront experience by implementing subtle, quiet luxury Framer Motion micro-interactions and staggered scroll reveals across key components.

**Architecture:** Integrate `framer-motion` variants, `whileInView`, `whileHover`, and spring transitions across `ProductCard`, `NewArrivalsSection`, `EidEditSection`, `BestSellersSection`, and `BrandPhilosophySection`.

**Tech Stack:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS, Framer Motion, Vitest.

**Spec:** `frontend/docs/superpowers/specs/2026-11-30-quiet-luxury-motion-design.md`

## Global Constraints
- Only use standard Framer Motion constructs (`motion.div`, `motion.button`, `whileInView`, `viewport: { once: true }`).
- Animation durations must remain subtle and restrained (0.3s - 0.7s), avoiding disruptive cartoonish springs.
- Preserve existing data-testid and DOM structure so all 13 existing Vitest tests remain passing.

## Review Focus
- Mobile performance: `viewport={{ once: true, margin: "-50px" }}` to avoid repeated triggers on scroll direction changes.
- Fallback during SSR: no hydration mismatch with `motion` components.

---

### Task 1: ProductCard Quiet Luxury Micro-Interactions
**Files:**
- Modify: `frontend/components/product-card.tsx`
- Test: `frontend/tests/home.test.tsx`

- [ ] **Step 1: Check existing ProductCard interactions & write/verify tests**
- [ ] **Step 2: Add refined `whileHover={{ y: -6 }}` and spring physics to wishlist button**
- [ ] **Step 3: Run Vitest to verify all tests pass**
- [ ] **Step 4: Commit task changes**

---

### Task 2: New Arrivals Staggered Scroll Reveal
**Files:**
- Modify: `frontend/components/new-arrivals-section.tsx`
- Test: `frontend/tests/home.test.tsx`

- [ ] **Step 1: Wrap header and grid in `motion.div` with staggered variants**
- [ ] **Step 2: Test scroll reveal in browser & Vitest**
- [ ] **Step 3: Commit task changes**

---

### Task 3: The Eid Edit Asymmetric Visual Motion
**Files:**
- Modify: `frontend/components/eid-edit-section.tsx`
- Test: `frontend/tests/home.test.tsx`

- [ ] **Step 1: Add smooth fade-up & scale-in to the 3 asymmetric visual cards**
- [ ] **Step 2: Run Vitest to verify tests pass**
- [ ] **Step 3: Commit task changes**

---

### Task 4: Best Sellers & Brand Philosophy Motion
**Files:**
- Modify: `frontend/components/best-sellers-section.tsx`
- Modify: `frontend/components/brand-philosophy-section.tsx`
- Test: `frontend/tests/home.test.tsx`

- [ ] **Step 1: Add staggered card reveals to BestSellersSection and BrandPhilosophySection**
- [ ] **Step 2: Run Vitest to verify tests pass**
- [ ] **Step 3: Commit task changes**

---

### Task 5: End-to-End Verification & Build
**Files:**
- Verification: Vitest suite & Next.js production build

- [ ] **Step 1: Run `pnpm test`**
- [ ] **Step 2: Run `pnpm build`**
- [ ] **Step 3: Commit and push to main**
