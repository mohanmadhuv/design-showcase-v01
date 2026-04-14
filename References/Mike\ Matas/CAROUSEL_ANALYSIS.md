# mikematas.com Carousel Technical Analysis

**Website:** https://mikematas.com/
**Date Analyzed:** 2026-03-18
**Focus:** Drag/swipe carousel interaction mechanism

---

## Technology Stack

- **Framework:** Next.js (build ID: `d3XlItnKC_83Vr_yvx2y-`)
- **Animation Library:** React Spring (`@react-spring/web`) for physics-based animations
- **State Management:** Redux (carousel index, gallery state)
- **Carousel Type:** Discrete page-turning carousel (not continuous scroll)
- **Movement:** `transform: translate3d(X, 0, 0)` — GPU-composited, NOT `overflow-x: scroll` or `scrollLeft`

---

## Architecture Overview

### 1. Event Model

**Separate listeners** for each input type (NOT unified pointer events):

- **Mouse:** `mousedown`, `mousemove`, `mouseup`, `mouseleave`
- **Touch:** `touchstart`, `touchmove`, `touchend`
- **Keyboard:** `ArrowLeft`, `ArrowRight`, `ArrowDown`, `Escape`
- **Wheel:** `wheel` event with `deltaX`/`deltaY` scaling

Conditional registration based on `E.IsTouchDevice` detection.

### 2. Drag Handler Class (`Or`)

Maintains state during interaction:

```typescript
{
  _origin: number;              // initial position
  _pos: number;                 // current position
  _delta: number;               // accumulated displacement
  _isDragging: boolean;
  _history: Xe;                 // velocity tracker (array of {point, time})
  _axisLock: {x, y};           // axis lock booleans
  _threshold: number;           // activation distance (5px)
  _context: 'mouse' | 'wheel';
}
```

### 3. Drag Thresholds

| Constant | Value | Purpose |
|----------|-------|---------|
| `pageableMinDragDistance` | **5 px** | Minimum movement before drag activates |
| `pageableLockYAxisThreshold` | **10 px** | Vertical movement that locks to Y axis |
| `pageableEnableYAxisThreshold` | **40 px** | Vertical movement that overrides X (enables Y-only scroll) |
| `pageableDragVelocityThreshold` | **10 px/frame** | Velocity threshold to trigger page flip on drag end |

**CSS Applied:**
```css
.pageable_root {
  touch-action: manipulation;  /* allows single-tap, blocks scroll */
}
```

---

## Velocity & Momentum Algorithm

### Kalman Filter for Smoothing

Raw pointer positions are filtered through a **Kalman filter** before velocity computation:

```javascript
Le.kalman(historyArray, { R: 0.01, Q: 0.5 })
```

**Parameters:**
- **Q = 0.5** — process noise (how much true state can change between samples)
- **R = 0.01** — measurement noise (input jitter amount)

This smooths finger tremor and pointer jitter without introducing lag. The last ~2-3 frames dominate the output.

### Velocity Computation

After Kalman filtering:
1. Compute velocity across a rolling history window (~2 frames)
2. Scale by `devicePixelRatio`
3. Clamp to maximum of **50 px/frame**

### React Spring Integration

On `dragEnd`, velocity is passed directly to React Spring:

```javascript
this._spring.api.start({
  v: 1,
  config: { velocity: n.velocity.x }  // ← filtered velocity seed
})
```

React Spring's physics engine then handles the momentum coast using its internal mass-spring-damper model.

---

## Carousel Movement Mechanics

### Transform-Based (NOT Scroll)

The entire carousel track is translated, not scrolled:

```javascript
// Pseudo-code
transform: translate3d(positionX, 0, 0);  // GPU-composited
```

**No `overflow-x: auto`, no `scrollLeft`, no CSS scroll-snap.**

### DOM Structure

```css
.carousel_root {
  position: fixed; left: 0; right: 0; top: 0; bottom: 0;
}

.carousel_inner {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.carouselTrack {
  display: flex;
  flex-shrink: 0;
  will-change: transform;       /* GPU promotion */
}

.carouselItem {
  flex-shrink: 0;
  overflow: hidden;
}
```

### Snap Behavior

**Velocity-based discrete paging** (NOT CSS scroll-snap):

1. On `dragEnd`, check if `velocity.x > DragVelocityThreshold (10 px/frame)`
2. If YES → dispatch `Carousel.PageRight` or `Carousel.PageLeft`
3. If NO → spring back to current page
4. Carousel index is integer state in Redux; incremented/decremented by page actions

### Bounds Enforcement

**Hard stops** at carousel edges:
- At `index === 0` → `PageLeft` returns early
- At `index >= totalItems - 1` → `PageRight` returns early
- No rubber-band overscroll

### Wheel Input Handling

Trackpad/wheel scrolls are scaled down:

```javascript
f = {
  x: -n.deltaX * 0.8,    // 80% of horizontal delta
  y: -n.deltaY * 0.4     // 40% of vertical delta
}
```

This allows diagonal trackpad scrolls to still drive the carousel but with reduced Y sensitivity.

---

## Spring Configuration

All spring physics values come from CSS module design tokens:

| Config | Tension | Friction | Notes |
|--------|---------|----------|-------|
| **SpringConfig** | 170 | 26 | Main carousel animation — crisp snap with minimal overshoot |
| **ChainConfig** | 120 | 14 | Cascaded element animations |
| **MobileSpringConfig** | 120 | 17 | Touch-optimized (lower tension, slightly more friction) |

**Physics Model:** Mass-spring-damper
- Tension controls stiffness
- Friction controls damping
- `config.velocity` seeds the spring with the captured momentum

The critically damped tuning (friction ≈ 2√(tension × mass)) creates snappy, non-ringing motion.

---

## Key Insights for Implementation

### Why This Feels Smooth

1. **Transform compositing** — runs on GPU compositor thread, no layout cost
2. **Kalman-filtered velocity** — smooth momentum without jitter
3. **React Spring physics** — natural deceleration curve (not exponential decay)
4. **Discrete paging** — each "page turn" is a satisfying, predictable snap

### Why NOT Use This Exact Approach

- **Complexity:** Kalman filter + Redux + React Spring is heavy for a simple carousel
- **Discrete vs Continuous:** mikematas uses page-turning; design-showcase needs free-scroll
- **Over-engineering:** For a portfolio, the physics overhead isn't necessary

### What TO Adopt

- ✅ **Transform-based positioning** (biggest smoothness gain)
- ✅ **`will-change: transform`** GPU hint
- ✅ **`touch-action: none`** for full control
- ❌ **Kalman filter** (optional; EMA smoothing is sufficient for continuous scroll)
- ❌ **React Spring** (exponential decay momentum is fine for continuous scroll)
- ❌ **Redux** (unnecessary for a single carousel)

---

## Simplified High-Performance Carousel

For design-showcase, the optimal approach is:

**Transform-based continuous scroll with exponential decay momentum:**

```tsx
// Position tracking
const positionRef = useRef(0);  // 0 to -maxScroll

// Drag
const newX = clamp(startPos + dx, minX, 0);
trackRef.style.transform = `translate3d(${newX}px, 0, 0)`;

// Momentum
const step = (ts) => {
  velocity *= pow(0.97, dt/16);  // frame-rate-independent friction
  newX = clamp(positionRef + velocity * dt, minX, 0);
  trackRef.style.transform = `translate3d(${newX}px, 0, 0)`;
  if (|velocity| < threshold) stop();
  rAF(step);
};
```

This gives 80% of the smoothness at 20% of the complexity.

---

## References

- **Live Site:** https://mikematas.com/
- **Technology:** Next.js, React Spring, Redux
- **Key Files (estimated):**
  - Carousel component with drag handler
  - Redux slice for carousel state
  - CSS module with spring configs and thresholds
  - Velocity/Kalman filter utilities

---

## Implementation Checklist

- [ ] Switch from `overflow-x-auto` + `scrollLeft` to `overflow-hidden` + `transform`
- [ ] Add `ResizeObserver` to track carousel bounds
- [ ] Implement velocity tracking (EMA smoothing)
- [ ] Add momentum animation with exponential decay
- [ ] Test drag responsiveness and momentum feel
- [ ] Verify touch + mouse both work smoothly
- [ ] Test bounds clamping (no overscroll)
- [ ] Profile performance (GPU layer promotion)
