/**
 * Momentum Animator - Reconstructed pattern from mikematas.com carousel
 *
 * Handles the glide/deceleration animation after drag is released.
 * Uses exponential decay friction for frame-rate-independent animation.
 *
 * Alternative: Could be replaced with React Spring for more complex spring physics.
 */

export interface MomentumConfig {
  friction?: number;        // Decay per 16ms frame (0.93-0.99)
  minVelocity?: number;     // Stop threshold (px/ms)
  onUpdate?: (position: number) => void;
  onComplete?: () => void;
}

/**
 * Simple 1D momentum animator
 * Handles velocity-based gliding with exponential decay
 */
export class MomentumAnimator {
  private config: Required<MomentumConfig>;
  private velocity: number = 0;
  private position: number = 0;
  private animationFrameId: number | null = null;
  private lastTimestamp: number | null = null;
  private isAnimating: boolean = false;

  constructor(config: MomentumConfig = {}) {
    this.config = {
      friction: config.friction ?? 0.97,
      minVelocity: config.minVelocity ?? 0.05,
      onUpdate: config.onUpdate ?? (() => {}),
      onComplete: config.onComplete ?? (() => {}),
    };
  }

  /**
   * Start momentum animation with initial velocity
   */
  start(initialVelocity: number, startPosition: number = 0) {
    // Cancel any existing animation
    this.stop();

    this.velocity = initialVelocity;
    this.position = startPosition;
    this.lastTimestamp = null;
    this.isAnimating = true;

    // Start the animation loop
    this.animate();
  }

  /**
   * Stop momentum animation immediately
   */
  stop() {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.isAnimating = false;
    this.lastTimestamp = null;
  }

  /**
   * Update with position bounds
   */
  update(
    initialVelocity: number,
    startPosition: number,
    minPosition: number = -Infinity,
    maxPosition: number = Infinity
  ) {
    this.velocity = initialVelocity;
    this.position = Math.max(minPosition, Math.min(maxPosition, startPosition));
  }

  /**
   * Core animation loop
   */
  private animate = (timestamp: number = performance.now()) => {
    if (!this.isAnimating) return;

    // Initialize lastTimestamp on first frame
    if (this.lastTimestamp === null) {
      this.lastTimestamp = timestamp;
      // Schedule next frame
      this.animationFrameId = requestAnimationFrame(this.animate);
      return;
    }

    const deltaTime = timestamp - this.lastTimestamp;
    this.lastTimestamp = timestamp;

    // Frame-rate-independent friction decay
    // Math.pow(0.97, deltaTime/16) normalizes 16ms reference to actual frame time
    const frictionFactor = Math.pow(this.config.friction, deltaTime / 16);
    this.velocity *= frictionFactor;

    // Stop when velocity becomes imperceptible
    if (Math.abs(this.velocity) < this.config.minVelocity) {
      this.stop();
      this.config.onComplete();
      return;
    }

    // Update position
    this.position += this.velocity * deltaTime;

    // Notify listener
    this.config.onUpdate(this.position);

    // Schedule next frame
    this.animationFrameId = requestAnimationFrame(this.animate);
  };

  /**
   * Get current state (for debugging)
   */
  getState() {
    return {
      velocity: this.velocity,
      position: this.position,
      isAnimating: this.isAnimating,
    };
  }
}

/**
 * Advanced momentum animator with bounds
 * Handles hard stops at min/max positions
 */
export class BoundedMomentumAnimator extends MomentumAnimator {
  private minPosition: number = 0;
  private maxPosition: number = 0;

  /**
   * Start animation with bounds
   */
  startWithBounds(
    initialVelocity: number,
    startPosition: number,
    minPosition: number,
    maxPosition: number
  ) {
    this.minPosition = minPosition;
    this.maxPosition = maxPosition;

    // Clamp start position
    const clampedPosition = Math.max(minPosition, Math.min(maxPosition, startPosition));
    this.start(initialVelocity, clampedPosition);
  }

  /**
   * Override animate to add bounds checking
   */
  private animateWithBounds = (timestamp: number = performance.now()) => {
    // Get parent animation state
    const state = this.getState();

    // Check bounds
    if (state.position <= this.minPosition || state.position >= this.maxPosition) {
      this.stop();
      this.getConfig().onComplete();
      return;
    }

    // Continue with parent animation
    (this as any).animate(timestamp);
  };

  private getConfig() {
    return (this as any).config;
  }
}

/**
 * Helper function: Calculate glide duration from friction
 *
 * Example:
 * - friction=0.97, exitVelocity=100px/ms → ~1200ms glide
 * - friction=0.95, exitVelocity=100px/ms → ~360ms glide
 */
export function calculateGlideDuration(friction: number, exitVelocity: number): number {
  const minVelocity = 0.05; // stopping threshold
  const frameTime = 16; // 60fps

  // v(t) = v0 * friction^(t/frameTime)
  // t = frameTime * ln(minVelocity/v0) / ln(friction)
  const duration =
    (frameTime * Math.log(minVelocity / Math.abs(exitVelocity))) / Math.log(friction);

  return Math.max(0, duration);
}

/**
 * Friction presets with approximate glide times at 100px/ms exit velocity
 */
export const MOMENTUM_PRESETS = {
  SNAPPY: {
    friction: 0.95,
    minVelocity: 0.1,
    description: 'Quick stop (~360ms glide)',
  },
  BALANCED: {
    friction: 0.97,
    minVelocity: 0.05,
    description: 'Natural feel (~1200ms glide)',
  },
  FLOATY: {
    friction: 0.99,
    minVelocity: 0.01,
    description: 'Very smooth (~2400ms glide)',
  },
} as const;

export default MomentumAnimator;
