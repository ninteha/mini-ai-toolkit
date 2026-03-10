'use client';

import { Job, JobStatus, JobType } from '@/types';
import { Button } from '@/components/ui/button';
import { truncateText, formatDate } from '@/lib/utils';
import { RotateCcwIcon, ImageIcon, FileTextIcon, AlertCircleIcon, BanIcon, ClockIcon } from 'lucide-react';

interface HistoryFeedProps {
  jobs: Job[];
  onRetry: (id: string) => void;
}

export function HistoryFeed({ jobs, onRetry }: HistoryFeedProps) {
  const historyJobs = jobs
    .filter((j) => j.status === JobStatus.FAILED || j.status === JobStatus.CANCELLED)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  if (historyJobs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <ClockIcon className="h-10 w-10 text-white/10 mb-3" />
        <p className="text-sm text-white/30">No failed or cancelled jobs</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 max-w-3xl mx-auto">
      {historyJobs.map((job) => (
        <div
          key={job.id}
          className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-4 py-3.5 transition-colors hover:bg-white/8"
        >
          {/* Status icon */}
          <div className="flex-shrink-0 mt-0.5 h-6 w-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
            {job.status === JobStatus.FAILED
              ? <AlertCircleIcon className="h-3 w-3 text-red-400/70" />
              : <BanIcon className="h-3 w-3 text-white/25" />
            }
          </div>

          <div className="flex-1 min-w-0">
            {/* Type + status row */}
            <div className="flex items-center gap-1.5 mb-1">
              {job.type === JobType.IMAGE
                ? <ImageIcon className="h-3 w-3 text-white/25" />
                : <FileTextIcon className="h-3 w-3 text-white/25" />
              }
              <span className="text-[10px] text-white/30 capitalize">{job.type}</span>
              <span className="text-white/15">·</span>
              <span className={`text-[10px] font-medium capitalize ${job.status === JobStatus.FAILED ? 'text-red-400/60' : 'text-white/25'}`}>
                {job.status}
              </span>
            </div>

            <p className="text-sm text-white/60 truncate">{truncateText(job.prompt, 80)}</p>

            {job.error && (
              <p className="text-[11px] text-red-400/40 mt-0.5 truncate">{job.error}</p>
            )}

            <p className="text-[11px] text-white/20 mt-1">{formatDate(job.createdAt)}</p>
          </div>

          <Button
            variant="ghost" size="sm"
            onClick={() => onRetry(job.id)}
            className="h-7 gap-1.5 px-3 text-xs text-white/25 hover:text-white/70 hover:bg-white/8 rounded-xl flex-shrink-0 cursor-pointer border border-transparent hover:border-white/10 transition-all"
          >
            <RotateCcwIcon className="h-3 w-3" />
            Retry
          </Button>
        </div>
      ))}
    </div>
  );
}
