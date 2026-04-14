/**
 * Carousel Component Example
 * Reconstructed pattern from mikematas.com
 *
 * This is a simplified example showing how to integrate:
 * - DragHandler for pointer input
 * - MomentumAnimator for velocity-based gliding
 * - Transform-based positioning
 * - Bounds clamping
 *
 * For production, optimize and test across devices.
 */

import React, { useRef, useEffect, useState } from 'react';
import { DragHandler } from './DragHandler';
import { BoundedMomentumAnimator } from './MomentumAnimator';
import styles from './carousel-styles.css';

export interface CarouselItem {
  id: string;
  title: string;
  image: string;
  description?: string;
}

export interface CarouselProps {
  items: CarouselItem[];
  onItemSelect?: (item: CarouselItem) => void;
  friction?: number;
  dragThreshold?: number;
}

/**
 * High-performance carousel with drag-to-scroll and momentum
 */
export const Carousel: React.FC<CarouselProps> = ({
  items,
  onItemSelect,
  friction = 0.97,
  dragThreshold = 5,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const dragHandlerRef = useRef<DragHandler | null>(null);
  const momentumRef = useRef<BoundedMomentumAnimator | null>(null);

  // State
  const [position, setPosition] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hasDragged, setHasDragged] = useState(false);
  const positionRef = useRef(0);
  const boundsRef = useRef({ min: 0, max: 0 });

  // Initialize drag handler and momentum animator
  useEffect(() => {
    if (!containerRef.current || !trackRef.current) return;

    // Compute bounds
    const updateBounds = () => {
      const maxScroll = trackRef.current!.scrollWidth - containerRef.current!.clientWidth;
      boundsRef.current = {
        min: -maxScroll,
        max: 0,
      };
    };

    updateBounds();

    // Create momentum animator
    momentumRef.current = new BoundedMomentumAnimator({
      friction,
      minVelocity: 0.05,
      onUpdate: (newPosition) => {
        positionRef.current = newPosition;
        applyTransform(newPosition);
        setPosition(newPosition);
      },
      onComplete: () => {
        setIsDragging(false);
      },
    });

    // Create drag handler
    dragHandlerRef.current = new DragHandler(containerRef.current, {
      threshold: dragThreshold,
      onDragStart: (x, y) => {
        // Cancel any running momentum
        momentumRef.current?.stop();
        setIsDragging(true);
        setHasDragged(false);
      },
      onDragMove: (x, y, dx, dy) => {
        // Mark as dragged if movement exceeds threshold
        if (Math.abs(dx) > dragThreshold) {
          setHasDragged(true);
        }

        // Compute new position (clamped)
        const newPos = positionRef.current + dx;
        const clampedPos = Math.max(boundsRef.current.min, Math.min(boundsRef.current.max, newPos));

        // Update visual position
        positionRef.current = clampedPos;
        applyTransform(clampedPos);
        setPosition(clampedPos);
      },
      onDragEnd: (velocity) => {
        // Commit position
        const finalPos = Math.max(
          boundsRef.current.min,
          Math.min(boundsRef.current.max, positionRef.current)
        );
        positionRef.current = finalPos;

        // Launch momentum animation
        if (Math.abs(velocity.x) > 0.01) {
          momentumRef.current?.startWithBounds(
            velocity.x,
            finalPos,
            boundsRef.current.min,
            boundsRef.current.max
          );
        }

        setIsDragging(false);
      },
    });

    // Watch for resizes
    const resizeObserver = new ResizeObserver(() => {
      updateBounds();
    });
    resizeObserver.observe(containerRef.current);
    resizeObserver.observe(trackRef.current);

    // Cleanup
    return () => {
      dragHandlerRef.current?.destroy();
      momentumRef.current?.stop();
      resizeObserver.disconnect();
    };
  }, [friction, dragThreshold]);

  // Apply CSS transform to track
  const applyTransform = (x: number) => {
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${x}px, 0, 0)`;
    }
  };

  // Handle click after drag detection
  const handleClickCapture = (e: React.MouseEvent) => {
    if (hasDragged) {
      e.stopPropagation();
      setHasDragged(false);
    }
  };

  // Handle item click (only if not dragged)
  const handleItemClick = (item: CarouselItem) => {
    if (!hasDragged && onItemSelect) {
      onItemSelect(item);
    }
  };

  return (
    <div
      ref={containerRef}
      className={`${styles['carousel-container']} ${isDragging ? 'is-dragging' : ''}`}
      onClickCapture={handleClickCapture}
    >
      <div
        ref={trackRef}
        className={styles['carousel-track']}
        style={{
          transform: 'translate3d(0, 0, 0)',
          willChange: 'transform',
        }}
      >
        {items.map((item) => (
          <div
            key={item.id}
            className={styles['carousel-item']}
            onClick={() => handleItemClick(item)}
            style={{ cursor: 'pointer' }}
          >
            <img
              src={item.image}
              alt={item.title}
              draggable={false}
              onDragStart={(e) => e.preventDefault()}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                display: 'block',
              }}
            />
            {item.title && (
              <div style={{ padding: '1rem' }}>
                <h3>{item.title}</h3>
                {item.description && <p>{item.description}</p>}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Carousel;

/**
 * Usage Example:
 *
 * const items: CarouselItem[] = [
 *   { id: '1', title: 'Project 1', image: '/img1.jpg' },
 *   { id: '2', title: 'Project 2', image: '/img2.jpg' },
 *   { id: '3', title: 'Project 3', image: '/img3.jpg' },
 * ];
 *
 * <Carousel
 *   items={items}
 *   friction={0.97}
 *   dragThreshold={5}
 *   onItemSelect={(item) => {
 *     console.log('Selected:', item.id);
 *     // Open modal, navigate, etc.
 *   }}
 * />
 */
