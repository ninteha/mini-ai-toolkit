'use client';

import { Job } from '@/types';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ImageGallery } from './image-gallery';
import { TextFeed } from './text-feed';
import { HistoryFeed } from './history-feed';
import { ImageIcon, FileTextIcon } from 'lucide-react';
import { useMemo } from 'react';
import { JobStatus, JobType } from '@/types';

interface ResultsTabsProps {
  jobs: Job[];
  onRetry: (id: string) => void;
  initialLoading?: boolean;
  loadMore: () => void;
  hasMore: boolean;
  isLoadingMore: boolean;
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function ResultsTabs({ jobs, onRetry, initialLoading, loadMore, hasMore, isLoadingMore, activeTab, onTabChange }: ResultsTabsProps) {
  const counts = useMemo(() => ({
    images: jobs.filter((j) => j.type === JobType.IMAGE && j.status === JobStatus.COMPLETED).length,
    text: jobs.filter((j) => j.type === JobType.TEXT && j.status === JobStatus.COMPLETED).length,
  }), [jobs]);

  return (
    <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
      {/* Centered glass pill tab bar */}
      <div className="flex justify-center mb-6">
        <TabsList className="h-8 w-fit bg-white/5 border border-white/10">
          <TabsTrigger
            value="images"
            className="h-6 gap-1.5 px-3 text-xs data-[active]:bg-white/15 data-[active]:text-white text-white/40 cursor-pointer"
          >
            <ImageIcon className="h-3 w-3" />
            Images
            {counts.images > 0 && (
              <span className="ml-0.5 rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] tabular-nums text-white/50">
                {counts.images}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger
            value="text"
            className="h-6 gap-1.5 px-3 text-xs data-[active]:bg-white/15 data-[active]:text-white text-white/40 cursor-pointer"
          >
            <FileTextIcon className="h-3 w-3" />
            Text
            {counts.text > 0 && (
              <span className="ml-0.5 rounded-full bg-white/10 px-1.5 py-0.5 text-[10px] tabular-nums text-white/50">
                {counts.text}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent value="images" className="mt-0">
        <ImageGallery jobs={jobs} initialLoading={initialLoading} loadMore={loadMore} hasMore={hasMore} isLoadingMore={isLoadingMore} />
      </TabsContent>

      <TabsContent value="text" className="mt-0">
        <TextFeed jobs={jobs} onRetry={onRetry} />
      </TabsContent>

      {/* History rendered when navigated from header */}
      <TabsContent value="history" className="mt-0">
        <HistoryFeed jobs={jobs} onRetry={onRetry} />
      </TabsContent>
    </Tabs>
  );
}
