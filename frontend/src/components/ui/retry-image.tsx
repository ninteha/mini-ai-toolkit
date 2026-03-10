'use client';

import { useState, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';

const MAX_RETRIES = 5;
const RETRY_DELAYS = [2000, 4000, 8000, 12000, 20000];

interface RetryImageProps {
  src: string;
  alt: string;
  className?: string;
  skeletonClassName?: string;
  onLoadedChange?: (loaded: boolean) => void;
}

export function RetryImage({ src, alt, className, skeletonClassName, onLoadedChange }: RetryImageProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');
  const retriesRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [retryKey, setRetryKey] = useState(0);

  const handleError = useCallback(() => {
    if (retriesRef.current >= MAX_RETRIES) { setStatus('error'); onLoadedChange?.(false); return; }
    const delay = RETRY_DELAYS[retriesRef.current] ?? 20000;
    retriesRef.current += 1;
    timerRef.current = setTimeout(() => setRetryKey((k) => k + 1), delay);
  }, [onLoadedChange]);

  const handleLoad = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setStatus('loaded');
    onLoadedChange?.(true);
  }, [onLoadedChange]);

  return (
    <div className="relative">
      {status !== 'loaded' && (
        <div className={cn(
          'w-full',
          status === 'loading' && 'animate-pulse bg-white/5',
          status === 'error' && 'bg-white/5 flex items-center justify-center py-20',
          skeletonClassName,
        )}>
          {status === 'error' && (
            <p className="text-xs text-white/30 text-center">Failed to load image</p>
          )}
        </div>
      )}
      <img
        key={retryKey}
        src={src}
        alt={alt}
        onLoad={handleLoad}
        onError={handleError}
        className={cn(
          'transition-opacity duration-500',
          status === 'loaded' ? 'opacity-100' : 'opacity-0 absolute inset-0 w-0 h-0',
          className,
        )}
      />
    </div>
  );
}
