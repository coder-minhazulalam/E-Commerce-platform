# Quiet Luxury Motion Design (Framer Motion) - OOTFY Atelier

## 1. Intent & Why
Elevate the user experience of the OOTFY luxury e-commerce storefront with subtle, quiet luxury motion. Traditional Bangladeshi handloom fashion (Jamdani, muslin, silk) demands restraint, sophistication, and craftsmanship rather than loud, disruptive animations. The goal is to provide fluid, responsive feedback and gentle scroll reveals that make the storefront feel alive, modern, and high-end.

## 2. Goals, Non-Goals & Anti-Goals
- **Goals:**
  - Add staggered scroll reveals (`whileInView`, `viewport: { once: true }`) to key homepage editorial sections:
    - `NewArrivalsSection` (headline + grid of product cards)
    - `EidEditSection` (asymmetric visual cards)
    - `BestSellersSection` (editorial grid & tab switches)
    - `BrandPhilosophySection` (tri-column editorial story)
  - Refine `ProductCard` micro-interactions:
    - Subtle hover elevation (`whileHover={{ y: -6 }}`) with smooth transition
    - Interactive heart wishlist toggle with spring scale animation (`whileTap={{ scale: 0.85 }}`)
    - Quick-Add bag button with tactile feedback
  - Maintain 100% test compatibility and high performance (no layout shifts, zero jank).
- **Non-Goals:**
  - No 3D gyro tilt or magnetic cursor followers (conflicts with quiet luxury).
  - No scroll-jacking or full-page snap scrolling (preserves natural shopping UX).
- **Anti-Goals:**
  - Excessive animation duration (>0.7s) or bouncy cartoon springs that diminish luxury branding.

## 3. Approaches Considered
1. **Approach A: Quiet Luxury Micro-Interactions (Selected by User)**
   - Staggered scroll reveals, organic micro-interactions, subtle image zooms, and tactile spring feedback.
   - *Why chosen:* Perfectly reflects OOTFY's heritage artisan ethos while maintaining rapid, effortless shopping.
2. **Approach B: High-Energy Fashion Runway Motion (Discarded)**
   - Cursor followers, magnetic buttons, 3D tilt.
   - *Why discarded:* Too aggressive and distracts from garment details.
3. **Approach C: Cinematic Storytelling Scroll-Jacking (Discarded)**
   - *Why discarded:* Blocks standard mobile/desktop scrolling and reduces conversion.

## 4. Components & Motion Specification
1. **`frontend/components/new-arrivals-section.tsx`**:
   - Header reveal (`opacity: 0, y: 16` -> `opacity: 1, y: 0`).
   - Staggered card container with `staggerChildren: 0.1` on viewport entry.
2. **`frontend/components/eid-edit-section.tsx`**:
   - Asymmetric layout cards reveal with smooth fade-in and scale (`scale: 0.98` -> `scale: 1`).
   - Hover zoom on images with smooth CSS cubic-bezier transition.
3. **`frontend/components/best-sellers-section.tsx`**:
   - Section header & grid fade-up.
4. **`frontend/components/brand-philosophy-section.tsx`**:
   - Tri-column philosophy cards stagger in with soft slide-up.
5. **`frontend/components/product-card.tsx`**:
   - Refined `whileHover={{ y: -6 }}` and smooth shadow transition.
   - Heart button spring animation with Framer Motion `motion.button`.
