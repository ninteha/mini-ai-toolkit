'use client';

import { Job, JobType, JobStatus } from '@/types';
import { TextCard } from './text-card';
import { FileTextIcon } from 'lucide-react';

interface TextFeedProps {
  jobs: Job[];
  onRetry: (id: string) => void;
}

export function TextFeed({ jobs, onRetry }: TextFeedProps) {
  const completedText = jobs
    .filter((j) => j.type === JobType.TEXT && j.status === JobStatus.COMPLETED && j.result)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (completedText.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <FileTextIcon className="h-10 w-10 text-muted-foreground/30 mb-3" />
        <p className="text-sm text-muted-foreground">No text generated yet</p>
        <p className="text-xs text-muted-foreground/60 mt-1">Switch to Text mode and generate your first piece</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 max-w-3xl mx-auto">
      {completedText.map((job) => (
        <TextCard key={job.id} job={job} onRetry={onRetry} />
      ))}
    </div>
  );
}
