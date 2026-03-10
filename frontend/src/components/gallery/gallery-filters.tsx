'use client';

import { cn } from '../../lib/utils';

interface GalleryFiltersProps {
  filters: { status?: string; type?: string };
  onChange: (filters: { status?: string; type?: string }) => void;
}

const statusFilters = [
  { label: 'All', value: undefined },
  { label: 'Completed', value: 'completed' },
  { label: 'Failed', value: 'failed' },
  { label: 'Cancelled', value: 'cancelled' },
];

const typeFilters = [
  { label: 'All', value: undefined },
  { label: 'Image', value: 'image' },
  { label: 'Text', value: 'text' },
];

export function GalleryFilters({ filters, onChange }: GalleryFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 mr-1">Status:</span>
        {statusFilters.map((f) => (
          <button
            key={f.label}
            onClick={() => onChange({ ...filters, status: f.value })}
            className={cn(
              'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
              filters.status === f.value
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 mr-1">Type:</span>
        {typeFilters.map((f) => (
          <button
            key={f.label}
            onClick={() => onChange({ ...filters, type: f.value })}
            className={cn(
              'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
              filters.type === f.value
                ? 'bg-gray-900 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            )}
          >
            {f.label}
          </button>
        ))}
      </div>
    </div>
  );
}
