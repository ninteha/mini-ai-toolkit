'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Job, CreateJobInput, JobStatus } from '../types';
import * as api from '../lib/api-client';
import { useSSE } from './use-sse';
import { toast } from 'sonner';

export function useJobs() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 1 });
  const [initialLoading, setInitialLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const initializedRef = useRef(false);

  const fetchJobs = useCallback(async (page = 1, append = false) => {
    if (page > 1) setIsLoadingMore(true);
    try {
      setError(null);
      const result = await api.getJobs({ page });
      setJobs((prev) => {
        if (!append) return result.jobs;
        const existingIds = new Set(prev.map((j) => j.id));
        const fresh = result.jobs.filter((j) => !existingIds.has(j.id));
        return [...prev, ...fresh];
      });
      setPagination(result.pagination);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to fetch jobs');
    } finally {
      setInitialLoading(false);
      setIsLoadingMore(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    setPagination((prev) => {
      if (prev.page >= prev.totalPages) return prev;
      fetchJobs(prev.page + 1, true);
      return prev;
    });
  }, [fetchJobs]);

  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      fetchJobs();
    }
  }, [fetchJobs]);

  // Real-time updates via SSE — update in place, never triggers loading
  useSSE((event) => {
    const { jobId, status, result, error: jobError } = event.data;

    setJobs((prev) => {
      const idx = prev.findIndex((j) => j.id === jobId);
      if (idx === -1) {
        fetchJobs(1);
        return prev;
      }

      const job = prev[idx];
      const updated = [...prev];
      updated[idx] = {
        ...job,
        status: status as JobStatus,
        result: result ?? job.result,
        error: jobError ?? job.error,
        updatedAt: event.data.updatedAt || new Date().toISOString(),
      };

      if (status === JobStatus.COMPLETED) {
        toast.success(job.type === 'image' ? 'Image generated' : 'Text generated', {
          description: job.prompt.length > 60 ? job.prompt.slice(0, 60) + '…' : job.prompt,
        });
      } else if (status === JobStatus.FAILED) {
        toast.error('Generation failed', {
          description: jobError || 'Something went wrong',
        });
      } else if (status === JobStatus.CANCELLED) {
        toast.info('Job cancelled');
      }

      return updated;
    });
  });

  const createJob = useCallback(async (input: CreateJobInput) => {
    const job = await api.createJob(input);
    setJobs((prev) => [job, ...prev]);
    return job;
  }, []);

  const cancelJob = useCallback(async (id: string) => {
    const job = await api.cancelJob(id);
    setJobs((prev) => prev.map((j) => (j.id === id ? job : j)));
    return job;
  }, []);

  const retryJob = useCallback(async (id: string) => {
    const job = await api.retryJob(id);
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...job, status: JobStatus.PENDING } : j)));
    return job;
  }, []);

  const updatePriority = useCallback(async (id: string, priority: number) => {
    const job = await api.updatePriority(id, priority);
    setJobs((prev) => prev.map((j) => (j.id === id ? job : j)));
    return job;
  }, []);

  const hasMore = pagination.page < pagination.totalPages;

  return {
    jobs,
    pagination,
    loading: initialLoading,
    isLoadingMore,
    hasMore,
    error,
    fetchJobs,
    loadMore,
    createJob,
    cancelJob,
    retryJob,
    updatePriority,
  };
}
