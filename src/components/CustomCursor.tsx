'use client';

import { useEffect, useState } from 'react';

const isClickable = (el: Element | null): boolean => {
  if (!el) return false;

  const tag = el.tagName.toLowerCase();
  if (['a', 'button', 'input', 'select', 'textarea', 'label'].includes(tag)) {
    return true;
  }

  const role = el.getAttribute('role');
  if (role === 'button' || role === 'link') {
    return true;
  }

  const tabindex = el.getAttribute('tabindex');
  if (tabindex !== null && tabindex !== '-1') {
    return true;
  }

  if (el.classList.contains('cursor-pointer')) {
    return true;
  }

  const style = (el as HTMLElement).style.cursor;
  if (style === 'pointer') {
    return true;
  }

  return isClickable(el.parentElement);
};

export function CustomCursor() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 1280px)');

    const handleMediaChange = (e: MediaQueryListEvent) => {
      setIsDesktop(e.matches);
    };

    setIsDesktop(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleMediaChange);

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
    };
  }, []);

  useEffect(() => {
    if (!isDesktop) return;

    const handleMouseMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
      setIsVisible(true);
    };

    const handleMouseOver = (e: MouseEvent) => {
      setIsHovering(isClickable(e.target as Element));
    };

    const handleMouseOut = () => {
      setIsHovering(false);
    };

    const handleMouseLeave = () => {
      setIsVisible(false);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        setIsVisible(false);
      }
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseover', handleMouseOver);
    document.addEventListener('mouseout', handleMouseOut);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseover', handleMouseOver);
      document.removeEventListener('mouseout', handleMouseOut);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isDesktop]);

  if (!isVisible || !isDesktop) return null;

  return (
    <div
      style={{
        position: 'fixed',
        left: `${position.x - 8}px`,
        top: `${position.y - 8}px`,
        width: '16px',
        height: '16px',
        borderRadius: '50%',
        backgroundColor: 'black',
        pointerEvents: 'none',
        zIndex: 9999,
        transform: isHovering ? 'scale(2)' : 'scale(1)',
        opacity: isHovering ? 0.5 : 1,
        transition: 'transform 0.15s ease, opacity 0.15s ease',
      }}
    />
  );
}
