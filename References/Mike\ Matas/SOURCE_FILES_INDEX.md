# Source Files Index — mikematas.com

**Note:** This document catalogs the source files identified in the mikematas.com carousel implementation. Since these are copyrighted production files, they are not saved directly. Instead, this index describes their structure and patterns for reference.

---

## Files Identified on Production Site

### HTML Files

**File:** `index.html` (Next.js rendered)
- **Type:** Next.js App Router page
- **Framework:** React 18+
- **Location:** Root page (`/`)
- **Key Elements:**
  - `<div id="__next">` root
  - `<main>` with full-viewport carousel layout
  - Gallery items as flex row
  - Modal overlay for detail view
  - Inline Next.js build ID: `d3XlItnKC_83Vr_yvx2y-`

---

### JavaScript/React Components

#### Main Carousel Component
- **Estimated file:** `components/Carousel.tsx` or `components/Gallery.tsx`
- **Framework:** React (function component)
- **Key features:**
  - Drag handler class `Or`
  - Velocity tracker class `Xe`
  - Redux dispatch for page actions
  - React Spring `useSpring` for animations
  - Pointer event listeners (separate mouse/touch/wheel)

#### Drag Handler Class (`Or`)
- **Purpose:** Manages pointer input (mouse/touch)
- **Properties:**
  ```typescript
  {
    _origin: number;
    _pos: number;
    _delta: number;
    _isDragging: boolean;
    _history: Xe;           // velocity tracker
    _axisLock: {x, y};
    _threshold: number;     // 5px
    _context: string;       // 'mouse' | 'wheel'
  }
  ```
- **Methods:**
  - `onDown(x, y, context)` — start tracking
  - `onMove(x, y)` — update position
  - `onUp()` — end drag, compute velocity

#### Velocity Tracker Class (`Xe`)
- **Purpose:** Smooth velocity computation
- **Pattern:** Kalman filter on history buffer
- **Config:**
  ```javascript
  kalman(historyArray, { R: 0.01, Q: 0.5 })
  ```
- **Output:** Smoothed velocity (px/frame)

---

### CSS/Styling Files

#### CSS Module for Carousel
- **Estimated file:** `styles/Carousel.module.css` or `styles/carousel.css`
- **Key classes:**
  - `.carousel_root` — full viewport fixed positioning
  - `.carousel_inner` — flex container (centered content)
  - `.carouselTrack` — animated flex row with `will-change: transform`
  - `.carouselItem` — individual carousel slide
  - `.pageable_root` — carousel root with `touch-action: manipulation`

#### Design Tokens CSS Module
- **Estimated file:** `styles/tokens.css` or `config/springs.css`
- **Values:**
  ```css
  --spring-tension: 170;
  --spring-friction: 26;
  --mobile-spring-tension: 120;
  --mobile-spring-friction: 17;
  --drag-threshold: 5px;
  --drag-velocity-threshold: 10px/frame;
  ```

---

### Redux Files

#### Gallery Slice / Reducer
- **Estimated file:** `store/gallery/carouselSlice.ts`
- **State shape:**
  ```typescript
  {
    currentIndex: number;
    gallerySize: number;
    isOpen: boolean;
    selectedProject: Project | null;
  }
  ```
- **Actions:**
  - `Carousel.PageRight` — increment index
  - `Carousel.PageLeft` — decrement index
  - `Gallery.Open(project)` — open modal
  - `Gallery.Close` — close modal

---

### JavaScript Utilities

#### Kalman Filter Utility
- **Estimated file:** `utils/kalman.ts`
- **Signature:**
  ```typescript
  function kalman(history: Point[], config: {R, Q}): FilteredValue
  ```
- **Purpose:** Smooth input jitter
- **Parameters:**
  - `R: 0.01` — measurement noise
  - `Q: 0.5` — process noise

#### Velocity Computation
- **Pattern:** Last N frames window → velocity (px/ms)
- **Scaling:** By `devicePixelRatio`
- **Clamping:** Max 50 px/frame

#### Touch Device Detection
- **Pattern:**
  ```typescript
  const isTouchDevice = () => {
    return (('ontouchstart' in window) ||
            (navigator.maxTouchPoints > 0) ||
            (navigator.msMaxTouchPoints > 0));
  };
  ```

---

### Configuration Files

#### Next.js Config
- **File:** `next.config.js` or `next.config.ts`
- **Key settings:**
  - Image optimization enabled
  - Custom webpack config (likely for bundle analysis)

#### Tailwind/CSS Config
- **Estimated file:** `tailwind.config.ts`
- **Custom values:**
  - Design tokens referenced in component styles
  - Custom spacing/sizing for portfolio sections

---

## Build Artifacts Identified

### JavaScript Bundles
- **Main bundle:** Contains React, Next.js runtime
- **Component bundles:** Split code for lazy-loaded sections
- **Build ID:** `d3XlItnKC_83Vr_yvx2y-` (used for cache busting)

### CSS Bundles
- **Global styles:** Reset, typography, layout
- **Component styles:** CSS Modules for carousel/gallery
- **PostCSS processing:** Autoprefixer, minification

---

## How to Capture These Files

### Method 1: Browser DevTools
1. Open https://mikematas.com/ in Chrome
2. DevTools → Sources tab
3. Expand `Top` → `mikematas.com` → expand folders
4. Click each `.tsx`, `.ts`, `.js` file to view source
5. Right-click → Save as (or copy)

### Method 2: Network Tab
1. DevTools → Network tab
2. Hard refresh (Cmd+Shift+R)
3. Filter by `*.js` type
4. Click each bundle → Response tab
5. Copy/save the content

### Method 3: Next.js Source Maps
1. If source maps are available: DevTools → Sources → `webpack://` folder
2. View compiled-to-source mapping
3. See actual `.tsx` files if source maps are public

### Method 4: GitHub (if public)
- Check if mikematas.com is open-source (unlikely for a portfolio)
- GitHub → Search for "mikematas carousel" or "drag handler"

---

## Pattern Examples (Reconstructed from Analysis)

### Carousel Component Structure
```tsx
export const Carousel: React.FC<CarouselProps> = ({ projects }) => {
  const dragHandler = useRef<Or>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, dispatch] = useReducer(carouselReducer, 0);

  useEffect(() => {
    const container = trackRef.current?.parentElement;
    if (!container) return;

    dragHandler.current = new Or(container, {
      onDragEnd: (velocity) => {
        const shouldPage = velocity > DRAG_VELOCITY_THRESHOLD;
        dispatch(shouldPage ? 'PAGE_RIGHT' : 'SNAP');
      }
    });

    return () => dragHandler.current?.destroy();
  }, []);

  return (
    <div className={styles.carousel_root}>
      <div className={styles.carousel_inner}>
        <div
          ref={trackRef}
          className={styles.carouselTrack}
          style={{
            transform: projects[index] ? `translate3d(...)` : 'translate3d(0,0,0)',
          }}
        >
          {projects.map((proj) => (
            <div key={proj.id} className={styles.carouselItem}>
              {/* Project content */}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
```

### Drag Handler Class (Reconstructed)
```typescript
class Or {
  private _origin: number;
  private _pos: number;
  private _isDragging: boolean;
  private _history: Xe;
  private _threshold: number = 5;

  constructor(element: HTMLElement, callbacks: DragCallbacks) {
    element.addEventListener('pointerdown', this.onPointerDown);
    element.addEventListener('pointermove', this.onPointerMove);
    element.addEventListener('pointerup', this.onPointerUp);
  }

  private onPointerDown = (e: PointerEvent) => {
    this._isDragging = true;
    this._origin = e.clientX;
    this._history = new Xe();
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this._isDragging) return;
    this._pos = e.clientX;
    this._history.add(e.clientX, performance.now());
  };

  private onPointerUp = (e: PointerEvent) => {
    this._isDragging = false;
    const velocity = this._history.getVelocity();
    this.callbacks.onDragEnd(velocity);
  };
}
```

---

## Legal & Attribution

These are **copyrighted files** owned by Mike Matas. This index is created for **educational/reference purposes only**.

- **Do not:** Copy/redistribute entire component code
- **Do:** Use patterns and concepts to implement your own version
- **Best practice:** Attribute inspiration in code comments

```tsx
// Inspired by carousel interaction from mikematas.com
// Uses transform-based positioning for GPU compositing
```

---

## How to Use This Reference

1. **Understand the pattern** → Read CAROUSEL_ANALYSIS.md
2. **Learn the architecture** → Review drag handler class structure above
3. **Implement your own** → Use CODE_PATTERNS.md as template
4. **Tune for your design** → Use TUNING_GUIDE.md

---

## Next Steps

To capture the actual source files:

1. Visit https://mikematas.com/
2. Open DevTools (F12 or Cmd+Option+I)
3. Go to Network tab
4. Hard refresh (Cmd+Shift+R on Mac, Ctrl+Shift+R on Windows)
5. Look for `.js` files with "carousel", "gallery", "drag" in the name
6. Save those files to this folder in their original format

Or if you'd like me to save template/example files based on the patterns we identified, let me know!
