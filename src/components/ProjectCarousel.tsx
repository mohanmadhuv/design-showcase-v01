/* eslint-disable @next/next/no-img-element */
'use client';

import { Project, ProjectImageType, ProjectImageDeviceType } from '@/types/project';
import { forwardRef, useState, useRef, useEffect, useCallback } from 'react';

interface ProjectCarouselProps {
  projects: Project[];
  onProjectSelect: (project: Project, sourceRect: DOMRect) => void;
}

const carouselBaseHeightByType: Record<ProjectImageType, number> = {
  mobile: 55,
  tablet: 55,
  desktop: 100,
};

const deviceScaleFactors: Partial<Record<ProjectImageDeviceType, number>> = {
  'iphone-se-2': 0.925,
  'iphone-se-3': 0.925,
  'iphone-11-pro': 0.963,
  'iphone-11': 1.009,
  'iphone-11-pro-max': 1.056,
  'iphone-12-mini': 0.897,
  'iphone-12': 0.981,
  'iphone-12-pro': 0.981,
  'iphone-12-pro-max': 1.075,
  'iphone-13-mini': 0.897,
  'iphone-13': 0.981,
  'iphone-13-pro': 0.981,
  'iphone-13-pro-max': 1.075,
  'iphone-14': 0.981,
  'iphone-14-pro': 0.986,
  'iphone-14-plus': 1.075,
  'iphone-14-pro-max': 1.074,
  'iphone-15': 0.987,
  'iphone-15-pro': 0.98,
  'iphone-15-plus': 1.074,
  'iphone-15-pro-max': 1.069,
  'iphone-16': 0.987,
  'iphone-16-pro': 1.0,
  'iphone-16-plus': 1.076,
  'iphone-16-pro-max': 1.09,
  'iphone-8-plus': 1.065,
  'iphone-8': 0.985,
  'iphone-7-plus': 1.065,
  'iphone-7': 0.985,
  'iphone-6s': 0.985,
  'iphone-5c': 0.87,
  'ipad': 1.3,
  'ipad-pro-11': 1.3,
  'macbook-pro-16': 1.0,
  'macbook-pro-14': 0.93,
  'macbook-pro-13': 0.87,
  'macbook-air-15': 0.89,
  'macbook-air-14': 0.85,
  'macbook-air-13': 0.81,
};

const getCarouselHeight = (project: Project): string => {
  const base = carouselBaseHeightByType[project.projectImageType];
  const scale = project.projectImageDeviceType
    ? (deviceScaleFactors[project.projectImageDeviceType] ?? 1.0)
    : 1.0;
  const height = base * scale;
  return `${height.toFixed(1)}%`;
};

interface CarouselImageProps {
  src: string;
  alt: string;
  height: string;
  onClick: (e: React.MouseEvent<HTMLImageElement>) => void;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
}

function CarouselImage({
  src,
  alt,
  height,
  onClick,
  scrollContainerRef,
}: CarouselImageProps) {
  const [loaded, setLoaded] = useState(false);
  const [inView, setInView] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const img = imgRef.current;
    if (img && img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    const img = imgRef.current;
    if (!img) return;

    // Create IntersectionObserver to detect when image enters viewport
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          // Disconnect once in view (one-time trigger)
          if (observerRef.current) {
            observerRef.current.disconnect();
            observerRef.current = null;
          }
        }
      },
      {
        root: scrollContainerRef.current,
        threshold: 0.1,
      }
    );

    observerRef.current = observer;
    observer.observe(img);

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
        observerRef.current = null;
      }
    };
  }, [scrollContainerRef]);

  const shouldSpawn = loaded && inView;

  return (
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      onLoad={() => setLoaded(true)}
      onClick={onClick}
      style={{
        height,
        width: 'auto',
        display: 'block',
        cursor: 'pointer',
        opacity: shouldSpawn ? 1 : 0,
        transform: shouldSpawn ? 'scale(1)' : 'scale(0.96)',
        transition: shouldSpawn
          ? 'opacity 350ms ease-out, transform 350ms ease-out'
          : 'none',
      }}
    />
  );
}

export const ProjectCarousel = forwardRef<HTMLDivElement, ProjectCarouselProps>(
  ({ projects, onProjectSelect }, ref) => {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const preloadImagesRef = useRef<HTMLImageElement[]>([]);
    const [canScrollLeft, setCanScrollLeft] = useState(false);
    const [canScrollRight, setCanScrollRight] = useState(true);

    const updateScrollState = useCallback(() => {
      const container = scrollContainerRef.current;
      if (!container) return;

      const { scrollLeft, scrollWidth, clientWidth } = container;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }, []);

    // Preload all carousel images on mount
    useEffect(() => {
      preloadImagesRef.current = projects.map((project) => {
        const img = new Image();
        img.src = project.projectThumbnail || '/placeholder.svg';
        return img;
      });
    }, [projects]);

    useEffect(() => {
      updateScrollState();
      const container = scrollContainerRef.current;
      if (!container) return;

      container.addEventListener('scroll', updateScrollState);
      window.addEventListener('resize', updateScrollState);

      return () => {
        container.removeEventListener('scroll', updateScrollState);
        window.removeEventListener('resize', updateScrollState);
      };
    }, [updateScrollState]);

    const scrollPrev = useCallback(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollBy({ left: -400, behavior: 'smooth' });
      }
    }, []);

    const scrollNext = useCallback(() => {
      if (scrollContainerRef.current) {
        scrollContainerRef.current.scrollBy({ left: 400, behavior: 'smooth' });
      }
    }, []);

    return (
      <div className="relative h-full flex flex-col">
        {/* Navigation buttons */}
        <div className="flex gap-2 pl-8 sm:pl-60 pt-4 pb-3 flex-shrink-0">
          <button
            onClick={scrollPrev}
            disabled={!canScrollLeft}
            suppressHydrationWarning
            className="w-12 h-12 rounded-full bg-[#ededed] text-[#000000] flex items-center justify-center
                       transition-all disabled:opacity-30 hover:enabled:bg-[#d4d4d4]"
            aria-label="Scroll carousel left"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="10 1 4 8 10 15" />
            </svg>
          </button>
          <button
            onClick={scrollNext}
            disabled={!canScrollRight}
            suppressHydrationWarning
            className="w-12 h-12 rounded-full bg-[#ededed] text-[#000000] flex items-center justify-center
                       transition-all disabled:opacity-30 hover:enabled:bg-[#d4d4d4]"
            aria-label="Scroll carousel right"
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="6 1 12 8 6 15" />
            </svg>
          </button>
        </div>

        {/* Scrollable container */}
        <div
          ref={scrollContainerRef}
          className="overflow-x-auto h-full flex-1"
          style={{
            scrollBehavior: 'smooth',
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
            overscrollBehaviorX: 'contain',
          }}
        >
          <div className="flex gap-8 sm:gap-20 pb-4 min-w-min pl-8 sm:pl-60 h-full">
            {projects.map((project) => (
              <div
                key={project.projectId}
                className="flex-shrink-0 relative group transition-all duration-300 overflow-hidden"
                style={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                }}
              >
                <CarouselImage
                  scrollContainerRef={scrollContainerRef}
                  src={project.projectThumbnail || '/placeholder.svg'}
                  alt={project.projectImageAlt}
                  height={getCarouselHeight(project)}
                  onClick={(e) => {
                    const rect = (e.currentTarget as HTMLImageElement).getBoundingClientRect();
                    onProjectSelect(project, rect);
                  }}
                />
              </div>
            ))}
            <div className="w-[64px] sm:w-[480px] flex-shrink-0" aria-hidden="true" />
          </div>
        </div>
      </div>
    );
  }
);

ProjectCarousel.displayName = 'ProjectCarousel';
