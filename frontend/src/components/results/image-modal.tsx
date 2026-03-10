'use client';

import { Job } from '@/types';
import { Dialog, DialogPortal, DialogOverlay } from '@/components/ui/dialog';
import { Dialog as DialogPrimitive } from '@base-ui/react/dialog';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import {
  CopyIcon, ExternalLinkIcon, CheckIcon, XIcon,
  DownloadIcon, CalendarIcon, SlidersHorizontalIcon, SparklesIcon,
} from 'lucide-react';
import { useState, useRef, useCallback } from 'react';
import { RetryImage } from '@/components/ui/retry-image';

interface ImageModalProps {
  job: Job | null;
  onClose: () => void;
}

export function ImageModal({ job, onClose }: ImageModalProps) {
  const [copied, setCopied] = useState(false);
  const lastJobRef = useRef<Job | null>(null);
  if (job) lastJobRef.current = job;
  const displayJob = job ?? lastJobRef.current;

  const handleCopy = useCallback(async () => {
    if (!displayJob?.result) return;
    await navigator.clipboard.writeText(displayJob.result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [displayJob]);

  const handleDownload = useCallback(async () => {
    if (!displayJob?.result) return;
    try {
      const res = await fetch(displayJob.result);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-image-${displayJob.id.slice(0, 8)}.jpg`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      window.open(displayJob.result, '_blank');
    }
  }, [displayJob]);

  const params = displayJob?.parameters as any;

  return (
    <Dialog open={!!job} onOpenChange={(open) => !open && onClose()}>
      <DialogPortal>
        {/* Blurred dark overlay */}
        <DialogOverlay className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=open]:fade-in-0 data-[state=closed]:fade-out-0 duration-200" />

        <DialogPrimitive.Popup
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 outline-none"
          onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
        >
          {/* Glass panel — bottom sheet on mobile, centered card on desktop */}
          <div className="
            w-full sm:w-auto sm:max-w-4xl
            rounded-t-3xl sm:rounded-3xl
            border border-white/10
            bg-black/50 backdrop-blur-xl
            overflow-hidden
            max-h-[92dvh] sm:max-h-[88vh]
            flex flex-col sm:flex-row
            data-open:animate-in data-closed:animate-out
            data-open:fade-in-0 data-closed:fade-out-0
            data-open:slide-in-from-bottom-4 sm:data-open:slide-in-from-bottom-0
            sm:data-open:zoom-in-95
            data-closed:slide-out-to-bottom-4 sm:data-closed:slide-out-to-bottom-0
            sm:data-closed:zoom-out-95
            duration-250
          ">
            {/* Drag handle — mobile only */}
            <div className="sm:hidden flex justify-center pt-3 pb-1 flex-shrink-0">
              <div className="w-10 h-1 rounded-full bg-white/20" />
            </div>

            {/* Image section */}
            <div className="flex-1 min-h-0 flex items-center justify-center bg-black/20 sm:max-w-[calc(100%-18rem)]">
              {displayJob?.result && (
                <RetryImage
                  src={displayJob.result}
                  alt={displayJob.prompt}
                  className="w-full sm:w-auto sm:h-full object-contain block"
                  skeletonClassName="aspect-square sm:aspect-auto sm:h-[60vh] sm:w-96"
                />
              )}
            </div>

            {/* Info panel */}
            <div className="w-full sm:w-72 flex-shrink-0 flex flex-col border-t sm:border-t-0 sm:border-l border-white/10 max-h-[50dvh] sm:max-h-none">
              {/* Header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 flex-shrink-0">
                <span className="text-[11px] font-medium text-white/40 uppercase tracking-wider">Details</span>
                <button
                  onClick={onClose}
                  className="h-7 w-7 flex items-center justify-center rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/40 hover:text-white/80 transition-colors cursor-pointer"
                >
                  <XIcon className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full">
                {/* Prompt */}
                <div>
                  <p className="text-[10px] font-medium text-white/30 uppercase tracking-wider mb-1.5">Prompt</p>
                  <p className="text-sm text-white/80 leading-relaxed">{displayJob?.prompt}</p>
                </div>

                {/* Enhanced prompt */}
                {displayJob?.enhancedPrompt && (
                  <div>
                    <div className="flex items-center gap-1 mb-1.5">
                      <SparklesIcon className="h-3 w-3 text-white/25" />
                      <p className="text-[10px] font-medium text-white/30 uppercase tracking-wider">Enhanced</p>
                    </div>
                    <p className="text-xs text-white/40 leading-relaxed italic">{displayJob.enhancedPrompt}</p>
                  </div>
                )}

                {/* Parameters */}
                {params && (params.width || params.model || params.style || params.seed !== undefined) && (
                  <div>
                    <div className="flex items-center gap-1 mb-2">
                      <SlidersHorizontalIcon className="h-3 w-3 text-white/25" />
                      <p className="text-[10px] font-medium text-white/30 uppercase tracking-wider">Parameters</p>
                    </div>
                    <div className="space-y-1.5">
                      {params.width && params.height && (
                        <div className="flex justify-between text-xs">
                          <span className="text-white/30">Size</span>
                          <span className="text-white/60 tabular-nums">{params.width}×{params.height}</span>
                        </div>
                      )}
                      {params.model && (
                        <div className="flex justify-between text-xs">
                          <span className="text-white/30">Model</span>
                          <span className="text-white/60 capitalize">{params.model}</span>
                        </div>
                      )}
                      {params.style && (
                        <div className="flex justify-between text-xs">
                          <span className="text-white/30">Style</span>
                          <span className="text-white/60 capitalize">{params.style}</span>
                        </div>
                      )}
                      {params.seed !== undefined && (
                        <div className="flex justify-between text-xs">
                          <span className="text-white/30">Seed</span>
                          <span className="text-white/60 tabular-nums">{params.seed}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Date */}
                <div className="flex items-center gap-1.5">
                  <CalendarIcon className="h-3 w-3 text-white/25" />
                  <p className="text-xs text-white/30">{formatDate(displayJob?.createdAt ?? '')}</p>
                </div>
              </div>

              {/* Action buttons */}
              <div className="px-4 py-3 border-t border-white/10 flex gap-2 flex-shrink-0">
                <Button
                  size="sm"
                  onClick={handleCopy}
                  className="flex-1 h-8 text-xs gap-1.5 bg-white/8 hover:bg-white/15 border border-white/10 text-white/60 hover:text-white rounded-xl cursor-pointer"
                  variant="ghost"
                >
                  {copied ? <CheckIcon className="h-3 w-3 text-emerald-400" /> : <CopyIcon className="h-3 w-3" />}
                  {copied ? 'Copied' : 'Copy URL'}
                </Button>
                <Button
                  size="sm"
                  onClick={handleDownload}
                  className="flex-1 h-8 text-xs gap-1.5 bg-white/8 hover:bg-white/15 border border-white/10 text-white/60 hover:text-white rounded-xl cursor-pointer"
                  variant="ghost"
                >
                  <DownloadIcon className="h-3 w-3" /> Download
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-8 w-8 p-0 bg-white/8 hover:bg-white/15 border border-white/10 text-white/60 hover:text-white rounded-xl cursor-pointer flex-shrink-0"
                  onClick={() => displayJob?.result && window.open(displayJob.result, '_blank')}
                >
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </DialogPrimitive.Popup>
      </DialogPortal>
    </Dialog>
  );
}
