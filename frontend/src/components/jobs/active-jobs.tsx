'use client';

import { Job, JobStatus } from '@/types';
import { Button } from '@/components/ui/button';
import { truncateText } from '@/lib/utils';
import { XIcon } from 'lucide-react';

interface ActiveJobsProps {
  jobs: Job[];
  onCancel: (id: string) => void;
}

export function ActiveJobs({ jobs, onCancel }: ActiveJobsProps) {
  const activeJobs = jobs.filter(
    (j) => j.status === JobStatus.PENDING || j.status === JobStatus.GENERATING
  );

  if (activeJobs.length === 0) return null;

  return (
    <div className="space-y-2">
      {activeJobs.map((job) => {
        const isGenerating = job.status === JobStatus.GENERATING;
        return (
          <div
            key={job.id}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md px-4 py-3"
          >
            {/* Animated status dot */}
            <span className="relative flex h-2 w-2 flex-shrink-0">
              <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${isGenerating ? 'animate-ping bg-emerald-400' : 'bg-white/30'}`} />
              <span className={`relative inline-flex h-2 w-2 rounded-full ${isGenerating ? 'bg-emerald-400' : 'bg-white/40'}`} />
            </span>

            <div className="flex-1 min-w-0">
              <p className="text-sm text-white/90 truncate">{truncateText(job.prompt, 72)}</p>
              <p className="text-[11px] text-white/40 mt-0.5 capitalize">
                {isGenerating ? 'Generating…' : 'Queued'} · {job.type}
              </p>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => onCancel(job.id)}
              className="h-6 w-6 p-0 text-white/30 hover:text-white hover:bg-white/10 flex-shrink-0 rounded-lg"
            >
              <XIcon className="h-3 w-3" />
            </Button>
          </div>
        );
      })}
    </div>
  );
}
