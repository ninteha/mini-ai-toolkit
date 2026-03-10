'use client';

import { STATUS_LABELS, STATUS_COLORS } from '../../lib/constants';
import { cn } from '../../lib/utils';

interface StatusBadgeProps {
  status: string;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium',
        STATUS_COLORS[status] || 'bg-gray-100 text-gray-800'
      )}
    >
      {status === 'generating' && (
        <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
      )}
      {status === 'pending' && (
        <span className="h-1.5 w-1.5 rounded-full bg-yellow-500" />
      )}
      {STATUS_LABELS[status] || status}
    </span>
  );
}
