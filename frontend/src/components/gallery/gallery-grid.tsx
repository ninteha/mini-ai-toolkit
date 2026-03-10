'use client';

import { useState } from 'react';
import { Job } from '../../types';
import { GalleryItem } from './gallery-item';
import { GalleryFilters } from './gallery-filters';
import { ResultDetail } from './result-detail';

interface GalleryGridProps {
  jobs: Job[];
  filters: { status?: string; type?: string };
  onFiltersChange: (filters: { status?: string; type?: string }) => void;
  pagination: { page: number; totalPages: number; total: number };
  onPageChange: (page: number) => void;
  onCancel: (id: string) => void;
  onRetry: (id: string) => void;
  loading: boolean;
}

export function GalleryGrid({
  jobs,
  filters,
  onFiltersChange,
  pagination,
  onPageChange,
  onCancel,
  onRetry,
  loading,
}: GalleryGridProps) {
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);

  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-gray-900">
          Generation History ({pagination.total})
        </h2>
        <GalleryFilters filters={filters} onChange={onFiltersChange} />
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <svg className="h-8 w-8 text-gray-300 animate-spin" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        </div>
      ) : jobs.length === 0 ? (
        <div className="text-center py-16">
          <svg className="h-12 w-12 text-gray-300 mx-auto mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
          <p className="text-sm text-gray-500">No generations yet. Create your first one above!</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {jobs.map((job) => (
              <GalleryItem
                key={job.id}
                job={job}
                onClick={() => setSelectedJob(job)}
                onCancel={onCancel}
                onRetry={onRetry}
              />
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-6">
              <button
                onClick={() => onPageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="rounded-md border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="text-sm text-gray-500">
                Page {pagination.page} of {pagination.totalPages}
              </span>
              <button
                onClick={() => onPageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                className="rounded-md border border-gray-200 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}

      {selectedJob && (
        <ResultDetail job={selectedJob} onClose={() => setSelectedJob(null)} />
      )}
    </section>
  );
}
