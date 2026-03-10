'use client';

import { JobType } from '../../types';
import { cn } from '../../lib/utils';

interface TypeSelectorProps {
  value: JobType;
  onChange: (type: JobType) => void;
}

export function TypeSelector({ value, onChange }: TypeSelectorProps) {
  return (
    <div className="flex rounded-lg border border-gray-200 p-1 bg-gray-50">
      <button
        type="button"
        onClick={() => onChange(JobType.IMAGE)}
        className={cn(
          'flex-1 rounded-md px-4 py-2 text-sm font-medium transition-all',
          value === JobType.IMAGE
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-500 hover:text-gray-700'
        )}
      >
        <span className="flex items-center justify-center gap-2">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          Image
        </span>
      </button>
      <button
        type="button"
        onClick={() => onChange(JobType.TEXT)}
        className={cn(
          'flex-1 rounded-md px-4 py-2 text-sm font-medium transition-all',
          value === JobType.TEXT
            ? 'bg-white text-gray-900 shadow-sm'
            : 'text-gray-500 hover:text-gray-700'
        )}
      >
        <span className="flex items-center justify-center gap-2">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Text
        </span>
      </button>
    </div>
  );
}
