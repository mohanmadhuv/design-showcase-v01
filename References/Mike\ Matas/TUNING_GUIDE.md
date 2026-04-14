# Carousel Tuning & Customization Guide

## Quick Reference: Key Parameters

### Drag Responsiveness

**Line in code:** `const newX = dragState.current.startPos + dx;`

To change drag speed during interaction:
```typescript
// Default (1:1 mapping)
const newX = dragState.current.startPos + dx;

// Faster (1.5x responsiveness)
const newX = dragState.current.startPos + (dx * 1.5);

// Slower (0.7x responsiveness)
const newX = dragState.current.startPos + (dx * 0.7);
```

| Multiplier | Feel |
|------------|------|
| **0.5** | Very sluggish, delayed |
| **0.8** | Conservative, controllable |
| **1.0** | Default, 1:1 tracking |
| **1.2** | Snappy, responsive |
| **1.5** | Very reactive, "loose" |

---

### Momentum Strength (Friction)

**Line in code:** `const FRICTION = 0.97;`

Controls how long carousel glides after release.

```typescript
const FRICTION = 0.95;  // Short glide (~360ms from 100 px/ms)
const FRICTION = 0.97;  // Medium glide (~1200ms) ← DEFAULT
const FRICTION = 0.99;  // Long glide (~2400ms), very floaty
```

**Tuning formula:**
```
Glide time (ms) ≈ ln(0.01) / ln(FRICTION) * 16 / 1000
```

| FRICTION | Glide Duration | Use Case |
|----------|---|---|
| **0.93** | ~100ms | Bouncy, digital feel |
| **0.95** | ~360ms | Snappy, quick stop |
| **0.97** | ~1200ms | Smooth, natural (iOS-like) |
| **0.99** | ~2400ms | Very smooth, floaty |

---

### Velocity Threshold (When to Stop)

**Line in code:** `const MIN_VELOCITY = 0.05;`

Determines imperceptible velocity. Lower = glides longer, uses more CPU.

```typescript
const MIN_VELOCITY = 0.01;   // Glide until basically invisible (~4x longer)
const MIN_VELOCITY = 0.05;   // Default, ~0.8px per frame at 60fps
const MIN_VELOCITY = 0.1;    // Stop sooner, ~1.6px per frame
```

**Recommendation:** `0.05` is sweet spot (imperceptible motion stops smoothly).

---

### Velocity Smoothing (Drag Jitter)

**Line in code:** `velocityRef.current = velocityRef.current * 0.6 + instantaneous * 0.4;`

The `0.6 / 0.4` split controls smoothness vs responsiveness.

```typescript
// More smoothing (jitter reduction)
velocityRef.current = velocityRef.current * 0.75 + instantaneous * 0.25;

// Default (balanced)
velocityRef.current = velocityRef.current * 0.6 + instantaneous * 0.4;

// More responsive (feels quicker)
velocityRef.current = velocityRef.current * 0.4 + instantaneous * 0.6;
```

| EMA Alpha | Smoothness | Responsiveness | Use Case |
|-----------|---|---|---|
| **0.2** | Very smooth, laggy | Slow | Reduces tremor on touch |
| **0.4** | Balanced | Balanced | **DEFAULT** |
| **0.6** | Less smooth | Snappy | Fast flick detection |

---

### Drag Activation Threshold

**Line in code:** `if (Math.abs(dx) > 5) dragState.current.hasDragged = true;`

Minimum pixels to move before drag is registered (distinguishes click from drag).

```typescript
if (Math.abs(dx) > 3) { ... }   // Sensitive, easy to trigger drag
if (Math.abs(dx) > 5) { ... }   // Default, safe from accidental drags
if (Math.abs(dx) > 10) { ... }  // Conservative, requires deliberate drag
```

| Threshold | Behavior |
|-----------|----------|
| **2-3 px** | Overly sensitive, accidental drags common |
| **5 px** | Balanced, intentional drag required ← DEFAULT |
| **10 px** | Conservative, requires deliberate movement |

---

## Preset Configurations

### "Snappy" Preset
For a responsive, quick-stop feel (e.g., product carousel):

```typescript
const FRICTION = 0.95;           // Short glide
const MIN_VELOCITY = 0.1;        // Stop sooner
const dragMultiplier = 1.2;      // Responsive drag
const velocityAlpha = 0.4;       // Balanced smoothing
```

### "Smooth" Preset
For a natural, iOS-like momentum feel (e.g., media gallery):

```typescript
const FRICTION = 0.97;           // Medium glide
const MIN_VELOCITY = 0.05;       // Default threshold
const dragMultiplier = 1.0;      // Normal 1:1 drag
const velocityAlpha = 0.4;       // Balanced smoothing
```

### "Floaty" Preset
For a luxurious, slow-motion feel (e.g., portfolio showcase):

```typescript
const FRICTION = 0.99;           // Very long glide
const MIN_VELOCITY = 0.01;       // Extended animation
const dragMultiplier = 0.9;      // Slightly slower drag
const velocityAlpha = 0.5;       // Slightly more smoothing
```

---

## Common Tuning Scenarios

### "Carousel feels sluggish"
→ Increase `dragMultiplier` (1.2 or 1.5)
→ Increase `FRICTION` (0.98 or 0.99)
→ Increase velocity smoothing (0.5 or 0.6)

### "Carousel feels twitchy / too responsive"
→ Decrease `dragMultiplier` (0.8 or 0.7)
→ Decrease `FRICTION` (0.95)
→ Increase drag threshold (10 px)

### "Momentum glide is too short"
→ Increase `FRICTION` (0.98, 0.99)
→ Decrease `MIN_VELOCITY` (0.01, 0.02)

### "Momentum glide is too long / floaty"
→ Decrease `FRICTION` (0.95, 0.93)
→ Increase `MIN_VELOCITY` (0.1, 0.15)

### "Dragging is jerky / jittery"
→ Increase velocity smoothing alpha (0.5, 0.6)
→ Reduce drag activation threshold (3 px instead of 5 px)

---

## CSS Optimization

### GPU Compositing Hints

```css
.carousel_container {
  /* Required: prevents browser from scrolling */
  touch-action: none;
}

.carousel_track {
  /* Critical for smooth animation */
  will-change: transform;

  /* Ensure 3D context */
  transform: translate3d(0, 0, 0);

  /* Optional: force GPU layer */
  backface-visibility: hidden;
  perspective: 1000px;
}
```

---

## Performance Monitoring

### Jank Detection

```javascript
// Measure frame time during drag
let lastFrameTime = performance.now();
const step = (ts) => {
  const frameTime = ts - lastFrameTime;
  lastFrameTime = ts;

  // Log if frame drops below 60fps (16.67ms)
  if (frameTime > 20) {
    console.warn(`Frame jank: ${frameTime.toFixed(1)}ms`);
  }
};
```

### Profile Checklist

- ✅ Chrome DevTools → Performance tab → record during drag
- ✅ Look for gaps in 60fps timeline (16.67ms target)
- ✅ Check "Rendering" section for repaints/reflows
- ✅ Verify `transform` changes don't trigger layout (should show "Rendering" only, not "Layout")

---

## Device-Specific Tuning

### Mobile Touch
Touch input is less precise; consider:
- **Slightly higher smoothing:** `0.5` instead of `0.4`
- **Slightly longer friction:** `0.98` instead of `0.97`
- **Larger drag threshold:** `8 px` instead of `5 px`

### Desktop Mouse
Mouse is precise; can be more responsive:
- **Lower smoothing:** `0.3` instead of `0.4`
- **Faster friction decay:** `0.95` instead of `0.97`
- **Lower threshold:** `4 px` instead of `5 px`

### Implementation

```typescript
const isTouchDevice = () => {
  return (('ontouchstart' in window) ||
          (navigator.maxTouchPoints > 0) ||
          (navigator.msMaxTouchPoints > 0));
};

// Adjust constants based on device
const FRICTION = isTouchDevice() ? 0.98 : 0.97;
const VELOCITY_ALPHA = isTouchDevice() ? 0.5 : 0.4;
const DRAG_THRESHOLD = isTouchDevice() ? 8 : 5;
```

---

## A/B Testing Guide

To test different configurations:

```typescript
// Store in URL params or sessionStorage
const params = new URLSearchParams(window.location.search);
const FRICTION = parseFloat(params.get('friction')) || 0.97;
const MIN_VELOCITY = parseFloat(params.get('minVel')) || 0.05;

// Test URLs:
// ?friction=0.95&minVel=0.1  → Snappy preset
// ?friction=0.99&minVel=0.01 → Floaty preset
```

---

## References

- **Transform Performance:** https://web.dev/high-performance-animations/
- **GPU Compositing:** https://developer.chrome.com/blog/inside-browser-part-3/
- **RequestAnimationFrame:** https://developer.mozilla.org/en-US/docs/Web/API/window/requestAnimationFrame
- **Touch Action CSS:** https://developer.mozilla.org/en-US/docs/Web/CSS/touch-action
