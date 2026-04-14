# Mike Matas Carousel Reference

**Context:** Analysis of the smooth carousel/drag interaction on https://mikematas.com/, used as reference for implementing high-performance carousel in design-showcase.

**Analysis Date:** March 18, 2026

---

## Contents

### 📋 [CAROUSEL_ANALYSIS.md](CAROUSEL_ANALYSIS.md)
**What it is:** Deep technical analysis of how mikematas.com implements their carousel.

**Key sections:**
- Technology stack (Next.js, React Spring, Redux)
- Event handling model (separate listeners for mouse/touch/wheel)
- Drag handler architecture
- Velocity computation with Kalman filtering
- Transform-based movement (GPU-composited)
- Spring physics configuration
- Why it feels smooth vs our previous scrollLeft approach

**Use this when:** You need to understand the technical architecture or want to implement something similar.

---

### 💻 [CODE_PATTERNS.md](CODE_PATTERNS.md)
**What it is:** Extracted code patterns and implementation snippets ready to use.

**Key sections:**
- Transform-based carousel structure (JSX layout)
- Complete drag handler pattern (onPointerDown, Move, Up)
- Momentum animation with exponential decay
- Bounds computation with ResizeObserver
- Click vs drag detection
- Performance checklist

**Use this when:** You're writing the actual implementation and need concrete code to reference.

---

### ⚙️ [TUNING_GUIDE.md](TUNING_GUIDE.md)
**What it is:** All the parameters you can tweak, what they do, and recommended values.

**Key sections:**
- Drag responsiveness multiplier
- Momentum friction (controls glide duration)
- Velocity threshold
- Velocity smoothing (EMA)
- Drag activation threshold
- Preset configurations (Snappy, Smooth, Floaty)
- Common tuning scenarios
- Device-specific recommendations
- Performance monitoring

**Use this when:** The carousel is implemented but feels "off" — you want to tune the feel to match your design vision.

---

## Quick Implementation Path

1. **Understand the architecture:** Read CAROUSEL_ANALYSIS.md
2. **Copy the patterns:** Use CODE_PATTERNS.md as templates
3. **Test & tune:** Use TUNING_GUIDE.md to adjust parameters

---

## Key Takeaways

### Why mikematas.com's carousel is smooth

1. **GPU-composited transforms** — `transform: translate3d()` runs on the compositor thread, not the main thread
2. **Kalman-filtered velocity** — input jitter is smoothed mathematically
3. **React Spring physics** — natural deceleration curve (not simple exponential decay)
4. **Discrete paging** — each page turn is a predictable, satisfying snap

### What to adopt for design-showcase

✅ **Transform-based positioning** (biggest smoothness win)
✅ **Will-change: transform GPU hint**
✅ **Touch-action: none for full control**
✅ **Exponential decay momentum** (simpler than React Spring, still feels great)
✅ **EMA velocity smoothing** (simpler than Kalman filter, still jitter-free)

❌ **Kalman filter** (unnecessary complexity for continuous scroll)
❌ **React Spring** (overkill for a portfolio)
❌ **Redux state management** (not needed for a single carousel)

---

## Side-by-Side Comparison

| Aspect | mikematas.com | design-showcase (target) |
|--------|---|---|
| **Carousel type** | Discrete paging | Continuous scroll |
| **Technology** | Next.js + React Spring + Redux | Next.js + React (local state) |
| **Movement** | `transform: translate3d` | `transform: translate3d` |
| **Momentum** | React Spring physics | Exponential decay |
| **Velocity smoothing** | Kalman filter | EMA |
| **Complexity** | High (production portfolio site) | Medium (good enough) |

---

## Testing Checklist

After implementation, verify:

- [ ] **Drag responsiveness** — cursor movement feels 1:1 (or your custom multiplier)
- [ ] **Momentum glide** — release → smooth deceleration over ~1 second
- [ ] **Momentum + re-drag** — mid-glide drag cancels momentum instantly
- [ ] **Bounds** — no overscroll, hard stop at carousel edges
- [ ] **Click detection** — normal click (< 5px movement) opens modal; drag (> 5px) prevents modal
- [ ] **Touch** — swipe works smoothly, same physics as mouse
- [ ] **Window resize** — carousel bounds update correctly
- [ ] **GPU compositing** — Chrome DevTools shows transform on compositor timeline, no layout jank

---

## Performance Notes

- **Expected frame rate:** 60 fps during drag and momentum
- **GPU layer:** Transform updates should NOT trigger layout or paint
- **Memory:** rAF loop cleans up via `cancelAnimationFrame` on unmount
- **Profile target:** "Rendering" timeline during drag (no "Layout" phase)

---

## Inspiration & Credits

- **Website:** https://mikematas.com/
- **Technologies Used:** Next.js, React Spring, Redux
- **Reference Date:** March 2026
- **Analysis Method:** Code inspection via browser DevTools and network tab

---

## Future Enhancements

Once basic transform-based carousel is working:

- [ ] Consider Kalman filter for even smoother input on touch devices
- [ ] Add page-snapping mode (discrete paging like mikematas)
- [ ] Implement keyboard navigation (arrow keys)
- [ ] Add mouse wheel support
- [ ] Optimize for different device types (different friction/smoothing)

---

## Questions to Answer During Implementation

1. **"How fast should the carousel respond to dragging?"**
   → Adjust `dragMultiplier` in CODE_PATTERNS.md

2. **"Should the carousel glide a long time or stop quickly?"**
   → Adjust `FRICTION` in TUNING_GUIDE.md

3. **"Is dragging jerky?"**
   → Increase velocity smoothing alpha in CODE_PATTERNS.md

4. **"Is momentum too floaty?"**
   → Decrease `FRICTION` in TUNING_GUIDE.md

---

**Last Updated:** March 18, 2026
**Status:** Analysis complete, ready for implementation
