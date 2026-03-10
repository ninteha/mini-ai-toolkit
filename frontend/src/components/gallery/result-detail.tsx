'use client';

import { Job, JobType } from '../../types';
import { StatusBadge } from '../jobs/status-badge';
import { formatDate } from '../../lib/utils';

interface ResultDetailProps {
  job: Job;
  onClose: () => void;
}

export function ResultDetail({ job, onClose }: ResultDetailProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="bg-white rounded-xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <StatusBadge status={job.status} />
            <span className="text-sm text-gray-500 capitalize">{job.type}</span>
            <span className="text-xs text-gray-400">{formatDate(job.createdAt)}</span>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div>
            <p className="text-xs font-medium text-gray-500 mb-1">Prompt</p>
            <p className="text-sm text-gray-900">{job.prompt}</p>
          </div>

          {job.enhancedPrompt && (
            <div>
              <p className="text-xs font-medium text-violet-600 mb-1">Enhanced Prompt</p>
              <p className="text-sm text-gray-900">{job.enhancedPrompt}</p>
            </div>
          )}

          {job.result && job.type === JobType.IMAGE && (
            <div>
              <img
                src={job.result}
                alt={job.prompt}
                className="w-full rounded-lg"
              />
            </div>
          )}

          {job.result && job.type === JobType.TEXT && (
            <div className="rounded-lg bg-gray-50 p-4">
              <pre className="text-sm text-gray-900 whitespace-pre-wrap font-sans">{job.result}</pre>
            </div>
          )}

          {job.error && (
            <div className="rounded-lg bg-red-50 p-3">
              <p className="text-sm text-red-700">{job.error}</p>
            </div>
          )}

          {job.parameters && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Parameters</p>
              <pre className="text-xs text-gray-600 bg-gray-50 rounded-lg p-2">
                {JSON.stringify(job.parameters, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
