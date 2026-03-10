'use client';

import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { Job, JobType, JobStatus } from '@/types';
import { ImageCard } from './image-card';
import { ImageModal } from './image-modal';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ImageGalleryProps {
  jobs: Job[];
  initialLoading?: boolean;
  loadMore: () => void;
  hasMore: boolean;
  isLoadingMore: boolean;
}

const SKELETON_HEIGHTS = ['h-48', 'h-64', 'h-56', 'h-72', 'h-48', 'h-60', 'h-52', 'h-64'];
const LOAD_SKELETON_HEIGHTS = ['h-56', 'h-48', 'h-64', 'h-52', 'h-60', 'h-56', 'h-48', 'h-64'];

function getColCount(width: number) {
  if (width >= 1024) return 4;
  if (width >= 640) return 3;
  return 2;
}

function useColumnCount(containerRef: React.RefObject<HTMLDivElement | null>) {
  const [cols, setCols] = useState(() =>
    typeof window !== 'undefined' ? getColCount(window.innerWidth) : 2
  );
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setCols(getColCount(entry.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef]);
  return cols;
}

function distributeToColumns<T>(items: T[], numCols: number): T[][] {
  const cols: T[][] = Array.from({ length: numCols }, () => []);
  items.forEach((item, i) => cols[i % numCols].push(item));
  return cols;
}

export function ImageGallery({ jobs, initialLoading, loadMore, hasMore, isLoadingMore }: ImageGalleryProps) {
  const [selected, setSelected] = useState<Job | null>(null);
  const [modelFilter, setModelFilter] = useState<string>('all');
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const prevIdsRef = useRef<Set<string>>(new Set());
  const sentinelRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const numCols = useColumnCount(containerRef);

  const completedImages = useMemo(
    () => jobs.filter((j) => j.type === JobType.IMAGE && j.status === JobStatus.COMPLETED && j.result),
    [jobs]
  );

  // Entrance animation for newly completed images
  useEffect(() => {
    const currentIds = new Set(completedImages.map((j) => j.id));
    const incoming = new Set<string>();
    currentIds.forEach((id) => {
      if (!prevIdsRef.current.has(id) && prevIdsRef.current.size > 0) incoming.add(id);
    });
    prevIdsRef.current = currentIds;
    if (incoming.size > 0) {
      setNewIds(incoming);
      const t = setTimeout(() => setNewIds(new Set()), 700);
      return () => clearTimeout(t);
    }
  }, [completedImages]);

  // Infinite scroll — fire loadMore when sentinel enters viewport
  const stableLoadMore = useCallback(loadMore, [loadMore]);
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore) stableLoadMore();
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, isLoadingMore, stableLoadMore]);

  const filtered = modelFilter === 'all'
    ? completedImages
    : completedImages.filter((j) => (j.parameters as any)?.model === modelFilter);

  const models = Array.from(new Set(completedImages.map((j) => (j.parameters as any)?.model).filter(Boolean)));

  // Distribute items into columns (round-robin preserves chronological order per column)
  const columns = useMemo(() => distributeToColumns(filtered, numCols), [filtered, numCols]);

  // Calculate which columns get a skeleton when loading more.
  // Skeletons continue from where real items left off in round-robin order.
  const skeletonColIndices = useMemo(() => {
    if (!isLoadingMore) return null;
    const perCol: number[][] = Array.from({ length: numCols }, () => []);
    // Show enough skeletons to fill each column at least once
    const count = numCols;
    for (let i = 0; i < count; i++) {
      const colIdx = (filtered.length + i) % numCols;
      perCol[colIdx].push(i);
    }
    return perCol;
  }, [isLoadingMore, numCols, filtered.length]);

  // Initial skeleton uses same column layout
  const skeletonColumns = useMemo(
    () => distributeToColumns(SKELETON_HEIGHTS, numCols),
    [numCols]
  );

  if (completedImages.length === 0 && !initialLoading) {
    return (
      <div ref={containerRef} className="flex flex-col items-center justify-center py-20 text-center">
        <ImageIcon className="h-10 w-10 text-muted-foreground/30 mb-3" />
        <p className="text-sm text-muted-foreground">No images generated yet</p>
        <p className="text-xs text-muted-foreground/60 mt-1">Switch to Image mode and generate your first image</p>
      </div>
    );
  }

  return (
    <>
      {models.length > 1 && (
        <div className="flex justify-end mb-4">
          <Select value={modelFilter} onValueChange={(val) => val && setModelFilter(val)}>
            <SelectTrigger className="h-8 w-36 text-xs cursor-pointer">
              <SelectValue placeholder="All models" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all" className="text-xs cursor-pointer">All models</SelectItem>
              {models.map((m) => (
                <SelectItem key={m} value={m} className="text-xs capitalize cursor-pointer">{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Column container — always mounted so ResizeObserver fires */}
      <div ref={containerRef} className="flex gap-3 items-start">
        {initialLoading
          ? skeletonColumns.map((col, ci) => (
              <div key={ci} className="flex-1 flex flex-col gap-3">
                {col.map((h, i) => (
                  <div key={i} className={cn('rounded-lg bg-muted animate-pulse', h)} />
                ))}
              </div>
            ))
          : columns.map((col, ci) => (
              <div key={ci} className="flex-1 flex flex-col gap-3">
                {col.map((job) => (
                  <div
                    key={job.id}
                    className={cn(newIds.has(job.id) && 'animate-in fade-in-0 zoom-in-90 duration-500')}
                  >
                    <ImageCard job={job} onClick={() => setSelected(job)} />
                  </div>
                ))}
                {/* Load-more skeletons in the correct column */}
                {skeletonColIndices?.[ci].map((skIdx) => (
                  <div
                    key={`sk-${skIdx}`}
                    className={cn(
                      'rounded-lg bg-muted animate-pulse',
                      LOAD_SKELETON_HEIGHTS[skIdx % LOAD_SKELETON_HEIGHTS.length]
                    )}
                  />
                ))}
              </div>
            ))
        }
      </div>

      {/* Sentinel — IntersectionObserver watches this */}
      <div ref={sentinelRef} className="h-1" />

      {!hasMore && completedImages.length > 0 && (
        <p className="text-center text-xs text-muted-foreground/40 py-6">All images loaded</p>
      )}

      <ImageModal job={selected} onClose={() => setSelected(null)} />
    </>
  );
}
