'use client';

import { Job, JobType, JobStatus } from '../../types';
import { StatusBadge } from '../jobs/status-badge';
import { JobActions } from '../jobs/job-actions';
import { truncateText, formatDate } from '../../lib/utils';

interface GalleryItemProps {
  job: Job;
  onClick: () => void;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
}

export function GalleryItem({ job, onClick, onCancel, onRetry }: GalleryItemProps) {
  return (
    <div
      className="group rounded-xl border border-gray-200 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
      onClick={onClick}
    >
      {/* Preview area */}
      <div className="aspect-square bg-gray-50 relative overflow-hidden">
        {job.status === JobStatus.COMPLETED && job.type === JobType.IMAGE && job.result && (
          <img
            src={job.result}
            alt={job.prompt}
            className="w-full h-full object-cover"
          />
        )}

        {job.status === JobStatus.COMPLETED && job.type === JobType.TEXT && job.result && (
          <div className="p-4 h-full overflow-hidden">
            <p className="text-xs text-gray-700 leading-relaxed line-clamp-[12]">
              {job.result}
            </p>
          </div>
        )}

        {(job.status === JobStatus.PENDING || job.status === JobStatus.GENERATING) && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <svg className="h-8 w-8 text-gray-300 mx-auto mb-2 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              <p className="text-xs text-gray-400">
                {job.status === JobStatus.PENDING ? 'Waiting...' : 'Generating...'}
              </p>
            </div>
          </div>
        )}

        {job.status === JobStatus.FAILED && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <svg className="h-8 w-8 text-red-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <p className="text-xs text-red-400">Failed</p>
            </div>
          </div>
        )}

        {job.status === JobStatus.CANCELLED && (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <svg className="h-8 w-8 text-gray-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              <p className="text-xs text-gray-400">Cancelled</p>
            </div>
          </div>
        )}
      </div>

      {/* Info area */}
      <div className="p-3">
        <p className="text-sm font-medium text-gray-900 truncate mb-2">
          {truncateText(job.prompt, 60)}
        </p>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <StatusBadge status={job.status} />
            <span className="text-xs text-gray-400">{formatDate(job.createdAt)}</span>
          </div>
          <div onClick={(e) => e.stopPropagation()}>
            <JobActions jobId={job.id} status={job.status} onCancel={onCancel} onRetry={onRetry} />
          </div>
        </div>
      </div>
    </div>
  );
}
