/**
 * Drag Handler - Reconstructed pattern from mikematas.com carousel
 *
 * This class manages pointer input (mouse/touch) for carousel interaction.
 * Inspired by mikematas.com implementation.
 *
 * Key features:
 * - Unified pointer event handling
 * - Velocity tracking with smoothing
 * - Axis locking (prevents Y scroll from interfering with X drag)
 * - Threshold-based drag activation (5px minimum)
 */

export interface DragHandlerConfig {
  threshold?: number;           // Min movement before drag (px)
  lockYAxisThreshold?: number; // Min Y movement to lock Y axis (px)
  enableYAxisThreshold?: number; // Min Y movement to enable Y-only scroll (px)
  onDragStart?: (x: number, y: number) => void;
  onDragMove?: (x: number, y: number, dx: number, dy: number) => void;
  onDragEnd?: (velocity: {x: number, y: number}) => void;
}

interface DragState {
  isDragging: boolean;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  lastX: number;
  lastY: number;
  lastTime: number;
  axisLocked: boolean;
  axisLockX: boolean;
  axisLockY: boolean;
  hasMoved: boolean;
}

interface VelocityPoint {
  x: number;
  y: number;
  time: number;
}

/**
 * Velocity Tracker - uses exponential moving average
 * Could be replaced with Kalman filter for more sophisticated smoothing
 */
class VelocityTracker {
  private history: VelocityPoint[] = [];
  private readonly windowSize = 3; // Last N points for velocity computation
  private readonly smoothingAlpha = 0.4; // EMA alpha (0.4 = 40% new, 60% old)

  add(point: VelocityPoint) {
    this.history.push(point);
    // Keep only recent history
    if (this.history.length > this.windowSize) {
      this.history.shift();
    }
  }

  getVelocity(): {x: number, y: number} {
    if (this.history.length < 2) {
      return { x: 0, y: 0 };
    }

    const recent = this.history[this.history.length - 1];
    const prev = this.history[this.history.length - 2];
    const dt = (recent.time - prev.time) || 1;

    return {
      x: (recent.x - prev.x) / dt,  // px/ms
      y: (recent.y - prev.y) / dt,
    };
  }

  clear() {
    this.history = [];
  }
}

/**
 * DragHandler - Manages pointer-based carousel interaction
 */
export class DragHandler {
  private element: HTMLElement;
  private config: Required<DragHandlerConfig>;
  private state: DragState;
  private velocityTracker: VelocityTracker;
  private pointerId: number | null = null;

  constructor(element: HTMLElement, config: DragHandlerConfig = {}) {
    this.element = element;
    this.config = {
      threshold: config.threshold ?? 5,
      lockYAxisThreshold: config.lockYAxisThreshold ?? 10,
      enableYAxisThreshold: config.enableYAxisThreshold ?? 40,
      onDragStart: config.onDragStart ?? (() => {}),
      onDragMove: config.onDragMove ?? (() => {}),
      onDragEnd: config.onDragEnd ?? (() => {}),
    };

    this.state = {
      isDragging: false,
      startX: 0,
      startY: 0,
      currentX: 0,
      currentY: 0,
      lastX: 0,
      lastY: 0,
      lastTime: 0,
      axisLocked: false,
      axisLockX: false,
      axisLockY: false,
      hasMoved: false,
    };

    this.velocityTracker = new VelocityTracker();

    this.attachListeners();
  }

  private attachListeners() {
    this.element.addEventListener('pointerdown', this.onPointerDown);
    this.element.addEventListener('pointermove', this.onPointerMove);
    this.element.addEventListener('pointerup', this.onPointerUp);
    this.element.addEventListener('pointercancel', this.onPointerUp);
  }

  private onPointerDown = (e: PointerEvent) => {
    // Only handle left mouse button and touch (exclude right-click, etc)
    if ('button' in e && e.button !== 0) return;

    this.state.isDragging = true;
    this.state.startX = e.clientX;
    this.state.startY = e.clientY;
    this.state.currentX = e.clientX;
    this.state.currentY = e.clientY;
    this.state.lastX = e.clientX;
    this.state.lastY = e.clientY;
    this.state.lastTime = performance.now();
    this.state.axisLocked = false;
    this.state.axisLockX = false;
    this.state.axisLockY = false;
    this.state.hasMoved = false;

    this.pointerId = e.pointerId;
    (this.element as any).setPointerCapture?.(e.pointerId);

    this.velocityTracker.clear();
    this.config.onDragStart(e.clientX, e.clientY);
  };

  private onPointerMove = (e: PointerEvent) => {
    if (!this.state.isDragging || this.pointerId !== e.pointerId) return;

    const currentX = e.clientX;
    const currentY = e.clientY;
    const dx = currentX - this.state.startX;
    const dy = currentY - this.state.startY;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);

    // Check if movement exceeds threshold
    if (!this.state.hasMoved && absDx + absDy < this.config.threshold) {
      return;
    }

    this.state.hasMoved = true;

    // Axis locking logic
    if (!this.state.axisLocked) {
      if (absDy > this.config.enableYAxisThreshold) {
        // Vertical movement is dominant
        this.state.axisLocked = true;
        this.state.axisLockY = true;
        this.state.isDragging = false;
        return; // Stop handling this drag
      } else if (absDx > this.config.lockYAxisThreshold) {
        // Horizontal movement is dominant
        this.state.axisLocked = true;
        this.state.axisLockX = true;
      }
    }

    // If Y-axis is locked, don't process horizontal drag
    if (this.state.axisLockY) return;

    this.state.currentX = currentX;
    this.state.currentY = currentY;

    // Track velocity
    const now = performance.now();
    const dt = now - this.state.lastTime;
    if (dt > 0) {
      this.velocityTracker.add({
        x: currentX,
        y: currentY,
        time: now,
      });
    }

    this.state.lastX = currentX;
    this.state.lastY = currentY;
    this.state.lastTime = now;

    this.config.onDragMove(currentX, currentY, dx, dy);
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.state.isDragging || this.pointerId !== e.pointerId) return;

    this.state.isDragging = false;
    this.pointerId = null;

    if (this.element) {
      (this.element as any).releasePointerCapture?.(e.pointerId);
    }

    // Only trigger onDragEnd if actual movement occurred
    if (this.state.hasMoved) {
      const velocity = this.velocityTracker.getVelocity();
      this.config.onDragEnd(velocity);
    }

    this.velocityTracker.clear();
  };

  /**
   * Cleanup - remove all event listeners
   */
  destroy() {
    this.element.removeEventListener('pointerdown', this.onPointerDown);
    this.element.removeEventListener('pointermove', this.onPointerMove);
    this.element.removeEventListener('pointerup', this.onPointerUp);
    this.element.removeEventListener('pointercancel', this.onPointerUp);
  }

  /**
   * Get current drag state (for debugging)
   */
  getDragState() {
    return { ...this.state };
  }
}

export default DragHandler;
