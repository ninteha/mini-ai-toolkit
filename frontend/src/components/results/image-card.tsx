'use client';

import { Job } from '@/types';
import { truncateText } from '@/lib/utils';
import { useState, useRef, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { RetryImage } from '@/components/ui/retry-image';

interface ImageCardProps {
  job: Job;
  onClick: () => void;
}

export function ImageCard({ job, onClick }: ImageCardProps) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div
      onClick={onClick}
      className="group relative overflow-hidden rounded-lg bg-muted cursor-pointer"
    >
      <RetryImage
        src={job.result!}
        alt={job.prompt}
        className="w-full block"
        skeletonClassName="aspect-square"
        onLoadedChange={setLoaded}
      />

      {/* Hover overlay — only when loaded */}
      {loaded && (
        <>
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-1 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-200">
            <p className="text-white text-xs leading-relaxed line-clamp-2">
              {truncateText(job.prompt, 120)}
            </p>
            <div className="flex items-center gap-1.5 mt-1.5">
              {(job.parameters as any)?.model && (
                <span className="text-white/60 text-[10px] capitalize">{(job.parameters as any).model}</span>
              )}
              {(job.parameters as any)?.width && (
                <>
                  <span className="text-white/40 text-[10px]">·</span>
                  <span className="text-white/60 text-[10px]">
                    {(job.parameters as any).width}×{(job.parameters as any).height}
                  </span>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
