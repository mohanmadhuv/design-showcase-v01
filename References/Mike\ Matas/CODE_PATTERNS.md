# Code Patterns & Implementation Reference

## Transform-Based Carousel Pattern

### Structure

```jsx
// Container (clip)
<div
  ref={containerRef}
  style={{ overflow: 'hidden', touchAction: 'none' }}
  onPointerDown={handleDown}
  onPointerMove={handleMove}
  onPointerUp={handleUp}
>
  {/* Track (animatable) */}
  <div
    ref={trackRef}
    style={{
      display: 'flex',
      transform: `translate3d(${positionX}px, 0, 0)`,
      willChange: 'transform',
    }}
  >
    {items}
  </div>
</div>
```

---

## Drag Handler Pattern

### State

```typescript
const positionRef = useRef(0);                    // current X position (0 to -maxScroll)
const dragState = useRef({
  isDragging: false,
  startX: 0,                                      // mouse/touch start X
  startPos: 0,                                    // position when drag began
  hasDragged: false,                              // distinguish drag from click
});
const velocityRef = useRef(0);                    // px/ms
const boundsRef = useRef({ min: 0 });            // min = -(maxScroll)
```

### onPointerDown

```typescript
const onPointerDown = (e) => {
  // Cancel running momentum
  if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

  // Capture pointer for tracking outside container
  containerRef.current.setPointerCapture(e.pointerId);

  // Record drag start
  dragState.current = {
    isDragging: true,
    startX: e.clientX,
    startPos: positionRef.current,
    hasDragged: false,
  };

  // Visual feedback
  containerRef.current.style.cursor = 'grabbing';
};
```

### onPointerMove

```typescript
const onPointerMove = (e) => {
  if (!dragState.current.isDragging) return;

  // Compute displacement from drag start
  const dx = e.clientX - dragState.current.startX;

  // Mark as drag if movement exceeds 5px threshold
  if (Math.abs(dx) > 5) dragState.current.hasDragged = true;

  // Clamp new position within bounds
  const newX = Math.max(
    boundsRef.current.min,
    Math.min(0, dragState.current.startPos + dx)
  );

  // Apply transform directly (no React re-render)
  trackRef.current.style.transform = `translate3d(${newX}px, 0, 0)`;

  // Track velocity for momentum
  const now = performance.now();
  const dt = now - lastMoveRef.current.t;
  if (dt > 0) {
    const instantaneous = -(e.clientX - lastMoveRef.current.x) / dt;
    // Exponential moving average: smooth jitter, still responsive
    velocityRef.current = velocityRef.current * 0.6 + instantaneous * 0.4;
  }
  lastMoveRef.current = { x: e.clientX, t: now };
};
```

### onPointerUp

```typescript
const onPointerUp = (e) => {
  if (!dragState.current.isDragging) return;

  dragState.current.isDragging = false;
  containerRef.current.releasePointerCapture(e.pointerId);
  containerRef.current.style.cursor = 'grab';

  // Commit final position
  const dx = e.clientX - dragState.current.startX;
  positionRef.current = Math.max(
    boundsRef.current.min,
    Math.min(0, dragState.current.startPos + dx)
  );

  // Launch momentum animation
  launchMomentum();
};
```

---

## Momentum Animation Pattern

### Exponential Decay Friction

```typescript
const launchMomentum = () => {
  const FRICTION = 0.97;        // per 16ms frame (0.95-0.98 range typical)
  const MIN_VELOCITY = 0.05;    // stop threshold (px/ms)
  let lastTs = null;

  const step = (ts) => {
    if (lastTs === null) { lastTs = ts; }
    const dt = ts - lastTs;
    lastTs = ts;

    // Frame-rate-independent decay
    velocityRef.current *= Math.pow(FRICTION, dt / 16);

    // Stop when velocity becomes imperceptible
    if (Math.abs(velocityRef.current) < MIN_VELOCITY) {
      animFrameRef.current = null;
      return;
    }

    // Update position
    const newX = Math.max(
      boundsRef.current.min,
      Math.min(0, positionRef.current + velocityRef.current * dt)
    );
    positionRef.current = newX;

    // Apply transform
    trackRef.current.style.transform = `translate3d(${newX}px, 0, 0)`;

    // Hard stop at bounds
    if (newX <= boundsRef.current.min || newX >= 0) {
      velocityRef.current = 0;
      animFrameRef.current = null;
      return;
    }

    // Continue animation
    animFrameRef.current = requestAnimationFrame(step);
  };

  animFrameRef.current = requestAnimationFrame(step);
};
```

### Friction Tuning

| FRICTION | Exit Velocity → Time to 50% | Feel |
|----------|---------------------------|------|
| **0.95** | 100 px/ms → 360ms | Snappy, short glide |
| **0.97** | 100 px/ms → 1200ms | Smooth, iOS-like |
| **0.98** | 100 px/ms → 2400ms | Very floaty |

---

## Bounds Computation Pattern

### ResizeObserver

```typescript
useEffect(() => {
  const updateBounds = () => {
    if (!containerRef.current) return;

    // containerRef.scrollWidth = full content width (even with overflow:hidden)
    const maxScroll = containerRef.current.scrollWidth - containerRef.current.clientWidth;

    // Position range: 0 (start) to -maxScroll (end)
    boundsRef.current.min = -maxScroll;
  };

  updateBounds();  // Initial

  // Watch for resize
  const ro = new ResizeObserver(updateBounds);
  ro.observe(containerRef.current);

  return () => ro.disconnect();
}, []);
```

### CSS Properties

```css
/* Container */
.carousel_container {
  overflow: hidden;           /* Clip overflowing track */
  touch-action: none;         /* All events go to JS, not browser */
}

/* Track */
.carousel_track {
  display: flex;
  will-change: transform;     /* GPU layer promotion */
  transform: translate3d(0, 0, 0);  /* Initial 3D context */
}
```

---

## Click vs Drag Detection

### Pattern

```typescript
// During onPointerMove, set flag if displacement > 5px
if (Math.abs(dx) > 5) dragState.current.hasDragged = true;

// In onClickCapture (fires before child onClick)
const onClickCapture = (e) => {
  if (dragState.current.hasDragged) {
    e.stopPropagation();  // Prevent image modal from opening
    dragState.current.hasDragged = false;
  }
};

// Apply to container with capture phase
<div onClickCapture={onClickCapture} ... />
```

---

## Velocity Smoothing

### Exponential Moving Average (EMA)

```typescript
// EMA with α = 0.4 (40% new, 60% old)
const instantaneous = -(e.clientX - lastMoveRef.current.x) / dt;
velocityRef.current = velocityRef.current * 0.6 + instantaneous * 0.4;
```

**Why EMA over simple average:**
- Last ~2-3 events dominate (most recent = most important)
- No buffer needed (O(1) memory)
- Naturally smooths without lag
- Responds quickly to direction changes

**Alternative: Kalman Filter** (mikematas.com approach)
- Better noise reduction on very jittery input (touch)
- Higher complexity
- Overkill for design portfolio

---

## Prevent Native Image Drag

```tsx
<img
  draggable={false}
  onDragStart={(e) => e.preventDefault()}
  style={{ cursor: 'pointer' }}
/>
```

---

## Performance Checklist

- ✅ **GPU layer:** `will-change: transform` + `transform: translate3d(..., 0, 0)`
- ✅ **No React re-renders:** All position updates via direct DOM property assignment
- ✅ **Pointer capture:** `setPointerCapture` keeps events even outside container
- ✅ **RAF loop:** Momentum runs in rAF, not setInterval or setTimeout
- ✅ **Bounds clamping:** `Math.max/min` prevents infinite scroll
- ✅ **Early exit:** Stop animation when velocity < threshold
- ✅ **Cleanup:** Cancel rAF on unmount to prevent memory leaks

---

## Testing Scenarios

1. **Fast drag + release** → smooth glide, momentum decays over ~1 second
2. **Slow drag + release** → minimal momentum, quick stop
3. **Drag mid-glide** → existing momentum cancels, new drag takes over immediately
4. **Drag to bounds** → hard stop, no overscroll bounce
5. **Click without drag** → modal opens normally
6. **Drag over item** → modal does NOT open (onClickCapture prevents it)
7. **Resize window** → bounds update, carousel stays within range
8. **Touch input** → same smooth physics as mouse (no native scroll)
