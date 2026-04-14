/* eslint-disable @next/next/no-img-element */
'use client';

import { Project } from '@/types/project';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';

interface ProjectModalProps {
  project: Project;
  sourceRect: DOMRect | null;
  onClose: () => void;
}

export function ProjectModal({ project, sourceRect, onClose }: ProjectModalProps) {
  const imgRef = useRef<HTMLImageElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);
  const isMountedRef = useRef(true);
  const [animating, setAnimating] = useState(false);

  const handleClose = () => {
    if (closingRef.current) return;
    closingRef.current = true;

    const img = imgRef.current;
    if (!img || !sourceRect) {
      onClose();
      return;
    }

    // Step 1: Fade content first
    if (contentRef.current) {
      contentRef.current.style.transition = 'opacity 200ms ease-out';
      contentRef.current.style.opacity = '0';
    }

    // Step 2: After content fades, animate image back to carousel using transform
    setTimeout(() => {
      // Clear any previous transform/transition, keep image at natural modal position
      img.style.transform = 'none';
      img.style.transition = 'none';

      // Get current position (natural modal position)
      const currentRect = img.getBoundingClientRect();

      // Compute FLIP transform to move from current (modal) to source (carousel)
      const dx = sourceRect.left - currentRect.left;
      const dy = sourceRect.top - currentRect.top;
      const scaleX = sourceRect.width / currentRect.width;
      const scaleY = sourceRect.height / currentRect.height;

      img.style.transformOrigin = 'top left';

      requestAnimationFrame(() => {
        // Animate the transform FROM modal position TO carousel position
        img.style.transition = 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)';
        img.style.transform = `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`;

        // Step 3: After image returns, fade root div then unmount
        setTimeout(() => {
          if (rootRef.current) {
            rootRef.current.style.transition = 'opacity 200ms ease-out';
            rootRef.current.style.opacity = '0';
          }
          // Step 4: Unmount after fade completes
          setTimeout(onClose, 200);
        }, 500);
      });
    }, 200);
  };

  // FLIP animation: measure, calculate transform, animate (using CSS transforms instead of position:fixed)
  useLayoutEffect(() => {
    const img = imgRef.current;

    if (!img || !sourceRect) {
      setAnimating(true);
      return;
    }

    // Measure the image in its final (natural) position
    const targetRect = img.getBoundingClientRect();

    if (targetRect.width === 0 || targetRect.height === 0) {
      // Image not loaded yet - show modal content immediately, then fade image in
      img.style.opacity = '0';
      img.style.transition = 'none';

      const cancelToken = { cancelled: false };

      const waitForLoad = (): Promise<void> => {
        return new Promise((resolve) => {
          if (img.complete && img.naturalWidth > 0) {
            resolve();
            return;
          }
          let settled = false;
          const cleanup = () => {
            settled = true;
            img.removeEventListener('load', onLoad);
            img.removeEventListener('error', onError);
            clearTimeout(timer);
          };
          const onLoad = () => { cleanup(); resolve(); };
          const onError = () => { cleanup(); resolve(); };
          const timer = setTimeout(() => { if (!settled) { cleanup(); resolve(); } }, 2000);
          img.addEventListener('load', onLoad);
          img.addEventListener('error', onError);
        });
      };

      // 1. Show modal content immediately (don't gate on image load)
      requestAnimationFrame(() => {
        if (cancelToken.cancelled) return;
        setAnimating(true);
      });

      // 2. Deferred FLIP: run carousel→modal animation once image loads
      const showImageWithFlip = async () => {
        await waitForLoad();
        if (cancelToken.cancelled) return;

        // Wait one rAF for browser to compute layout after image decodes
        await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        if (cancelToken.cancelled) return;

        const newTargetRect = img.getBoundingClientRect();

        if (newTargetRect.width === 0 || newTargetRect.height === 0) {
          // Fallback: can't compute FLIP, just show image in place
          img.style.opacity = '1';
          return;
        }

        // Apply inverted transform: place image at carousel position
        const dx = sourceRect.left - newTargetRect.left;
        const dy = sourceRect.top - newTargetRect.top;
        const scaleX = sourceRect.width / newTargetRect.width;
        const scaleY = sourceRect.height / newTargetRect.height;

        img.style.transformOrigin = 'top left';
        img.style.transform = `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`;
        img.style.transition = 'none';
        img.style.opacity = '1'; // make visible at carousel position

        // In next rAF: animate from carousel → modal (transform to none)
        requestAnimationFrame(() => {
          if (cancelToken.cancelled) return;
          img.style.transition = 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)';
          img.style.transform = 'none';
        });
      };

      showImageWithFlip();

      return () => {
        cancelToken.cancelled = true;
        if (img.style.opacity === '0') img.style.opacity = '1';
        img.style.transform = '';
      };
    }

    // Branch B: Image already loaded — apply FLIP animation immediately
    // Compute transform to place image at carousel position
    const dx = sourceRect.left - targetRect.left;
    const dy = sourceRect.top - targetRect.top;
    const scaleX = sourceRect.width / targetRect.width;
    const scaleY = sourceRect.height / targetRect.height;

    // Apply inverted transform (image visually at carousel position)
    img.style.transformOrigin = 'top left';
    img.style.transform = `translate(${dx}px, ${dy}px) scale(${scaleX}, ${scaleY})`;
    img.style.transition = 'none';

    requestAnimationFrame(() => {
      // Animate transform to identity (image moves to natural modal position)
      img.style.transition = 'transform 500ms cubic-bezier(0.22, 1, 0.36, 1)';
      img.style.transform = 'none';
      setAnimating(true);
    });

    return () => {
      // Cleanup: clear transform and transition
      img.style.transform = '';
      img.style.transition = '';
      img.style.transformOrigin = '';
    };
  }, [sourceRect]);

  useEffect(() => {
    // Cleanup: mark component as unmounted to prevent state updates in async handlers
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    // Close on Escape key
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleEscape);
    // Prevent body scroll
    document.body.style.overflow = 'hidden';

    return () => {
      window.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [sourceRect, onClose]);

  // Safety net: if tab was backgrounded mid-animation with opacity: 0, restore when tab becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        const img = imgRef.current;
        if (img && img.style.opacity === '0') {
          // Restore opacity and clear any pending transforms
          img.style.opacity = '1';
          img.style.transform = 'none';
          img.style.transition = '';
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-50 flex flex-col sm:flex-row overflow-y-auto sm:overflow-hidden"
      onClick={handleClose}
      style={{ background: '#ffffff' }}
    >
      {/* Dismiss button - top right corner */}
      <button
        onClick={handleClose}
        className="flex fixed top-4 right-4 z-[51] p-2 text-gray-600 hover:text-black transition-colors"
        aria-label="Close modal"
        style={{
          background: 'transparent',
          border: 'none',
          cursor: 'pointer',
          alignItems: 'center',
          justifyContent: 'center',
          width: '40px',
          height: '40px',
        }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Backdrop fade-in layer */}
      <div
        ref={backdropRef}
        className={`absolute inset-0 pointer-events-none modal-backdrop ${animating ? 'is-visible' : ''}`}
        style={{
          background: '#ffffff',
        }}
      />

      {/* Edge vignette overlay - hidden */}
      <div
        className="absolute inset-0 pointer-events-none hidden"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.12) 100%)',
        }}
      />

      {/* IMAGE COLUMN - Top on mobile / Left on desktop */}
      <div className={`flex-shrink-0 w-full h-[60vh] flex items-center relative z-10 pt-4 pb-4 sm:pt-0 sm:pb-0 sm:flex-1 sm:h-full sm:flex-shrink ${project.projectImageType === 'desktop' ? 'justify-end px-16 sm:pr-8 sm:py-16' : project.projectImageType === 'tablet' ? 'justify-center px-16 lg:px-0 lg:justify-end lg:pr-8 lg:py-16' : 'justify-center sm:justify-end sm:pr-8'}`}>
        {project.projectThumbnail && (
          <>
            {/* Radial glow beneath image */}
            <div
              className="absolute"
              style={{
                width: '400px',
                height: '400px',
                background: 'radial-gradient(circle, rgba(0,0,0,0.08) 0%, transparent 70%)',
                filter: 'blur(40px)',
                bottom: '-100px',
              }}
            />
            <img
              ref={imgRef}
              src={project.projectThumbnail}
              alt={project.projectImageAlt}
              className={`max-h-[95%] ${project.projectImageType === 'tablet' ? 'sm:max-h-[50%]' : 'sm:max-h-[64%]'}`}
              style={{
                width: 'auto',
                objectFit: 'contain',
                position: 'relative',
                zIndex: 10,
                willChange: 'transform',
              }}
            />
          </>
        )}
      </div>

      {/* CONTENT COLUMN - Bottom on mobile / Right on desktop */}
      <div
        ref={contentRef}
        className={`w-full flex flex-col justify-start relative px-6 py-8 sm:flex-1 sm:h-full sm:justify-center sm:px-0 sm:pl-8 sm:pr-16 modal-content z-10 bg-white sm:bg-transparent ${animating ? 'is-visible' : ''}`}
      >

        {/* Content container */}
        <div style={{ maxWidth: '550px' }}>
          {/* Project title and type/company - tightly grouped */}
          <div style={{ marginBottom: '40px' }}>
            <h1 className="text-[28px]" style={{ fontWeight: '400', color: '#000000', lineHeight: '1.3', marginBottom: '4px' }}>{project.projectName}</h1>

            {/* Type and Company */}
            <div>
              <p className="text-[28px]" style={{ fontWeight: '400', color: '#999999', lineHeight: '1.3', margin: '0' }}>
                {project.projectType}
                {project.projectType && project.projectCompany ? ',' : ''}
              </p>
              {project.projectCompany && (
                <p className="text-[28px]" style={{ fontWeight: '400', color: '#999999', lineHeight: '1.3', margin: '0' }}>{project.projectCompany}</p>
              )}
            </div>
          </div>

          {/* Buttons row - View More */}
          {project.projectLinks.length > 0 && (
            <div className="hidden" style={{ marginBottom: '48px' }}>
              <a
                href={project.projectLinks[0]}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-1 border-2 border-black rounded-full font-mono uppercase"
                style={{
                  textDecoration: 'none',
                  color: '#000000',
                  backgroundColor: 'transparent',
                  transition: 'all 0.3s ease',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#000000';
                  e.currentTarget.style.color = '#ffffff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'transparent';
                  e.currentTarget.style.color = '#000000';
                }}
              >
                View More<span style={{ fontSize: '20px' }}>›</span>
              </a>
            </div>
          )}

          {/* Overview and Outcomes - closely grouped together */}
          <div>
            {/* Overview Section */}
            {project.projectOverview && (
              <div style={{ marginBottom: '16px' }}>
                <p className="font-mono text-sm text-gray-400 uppercase tracking-wide mb-3" style={{ fontWeight: '600' }}>OVERVIEW</p>
                <p className="text-lg text-gray-600" style={{ lineHeight: '1.5' }}>{project.projectOverview}</p>
              </div>
            )}

            {/* Outcomes Section */}
            {project.projectOutcomes && (
              <div>
                <p className="font-mono text-sm text-gray-400 uppercase tracking-wide mb-3" style={{ fontWeight: '600' }}>OUTCOMES</p>
                <p className="text-lg text-gray-600" style={{ lineHeight: '1.5' }}>{project.projectOutcomes}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
