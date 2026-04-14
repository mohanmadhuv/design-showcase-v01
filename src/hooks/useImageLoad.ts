'use client';

import { useEffect, useRef, useState } from 'react';

interface UseImageLoadOptions {
  onLoadComplete?: () => void;
  timeout?: number;
}

export function useImageLoad(options: UseImageLoadOptions = {}) {
  const { onLoadComplete, timeout = 2000 } = options;
  const [isLoaded, setIsLoaded] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isLoaded && onLoadComplete) {
      onLoadComplete();
    }
  }, [isLoaded, onLoadComplete]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const handleLoad = () => {
    setIsLoaded(true);
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  const startTimeout = (callback: () => void) => {
    timeoutRef.current = setTimeout(callback, timeout);
  };

  const clearLoadTimeout = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  return {
    isLoaded,
    handleLoad,
    startTimeout,
    clearLoadTimeout,
  };
}
