'use client';

import { JobStatus } from '../../types';

interface JobActionsProps {
  jobId: string;
  status: JobStatus;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
}

export function JobActions({ jobId, status, onCancel, onRetry }: JobActionsProps) {
  const canCancel = status === JobStatus.PENDING || status === JobStatus.GENERATING;
  const canRetry = status === JobStatus.FAILED || status === JobStatus.CANCELLED;

  if (!canCancel && !canRetry) return null;

  return (
    <div className="flex gap-2">
      {canCancel && (
        <button
          onClick={() => onCancel(jobId)}
          className="rounded-md bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
        >
          Cancel
        </button>
      )}
      {canRetry && (
        <button
          onClick={() => onRetry(jobId)}
          className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 transition-colors"
        >
          Retry
        </button>
      )}
    </div>
  );
}
