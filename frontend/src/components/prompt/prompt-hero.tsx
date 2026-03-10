'use client';

import { useState, useEffect, useCallback } from 'react';
import { Job, JobStatus, JobType, CreateJobInput } from '@/types';
import { PromptForm } from './prompt-form';
import { ActiveJobs } from '../jobs/active-jobs';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import {
  PlusIcon, LoaderIcon, XIcon, ImageIcon, FileTextIcon,
  DownloadIcon, CopyIcon, CheckIcon, ShareIcon, ExternalLinkIcon, ChevronDownIcon,
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { RetryImage } from '../ui/retry-image';

interface PromptHeroProps {
  jobs: Job[];
  onCreateJob: (input: CreateJobInput) => Promise<Job>;
  onCancelJob: (id: string) => void;
  onModeChange?: (idle: boolean) => void;
  retryTrigger?: { jobId: string; key: number } | null;
}

type Mode = 'idle' | 'generating' | 'result';

function useFadeTransition() {
  const [visible, setVisible] = useState(true);
  const transition = useCallback((fn: () => void) => {
    setVisible(false);
    setTimeout(() => { fn(); setVisible(true); }, 220);
  }, []);
  return { visible, transition };
}

function useCopy(text: string) {
  const [copied, setCopied] = useState(false);
  const copy = useCallback(async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [text]);
  return { copied, copy };
}

// ── Generating card ──────────────────────────────────────────────
function GeneratingCard({ job, onCancel }: { job?: Job; onCancel: () => void }) {
  const isImage = job?.type === JobType.IMAGE;
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md overflow-hidden">
      <div className="h-0.5 w-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-transparent via-white/60 to-transparent"
          style={{ width: '50%', animation: 'slide 1.8s ease-in-out infinite' }}
        />
      </div>
      <div className="px-6 py-10 flex flex-col items-center text-center space-y-4">
        <div className="h-10 w-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center">
          {isImage
            ? <ImageIcon className="h-4 w-4 text-white/50" />
            : <FileTextIcon className="h-4 w-4 text-white/50" />}
        </div>
        <div className="space-y-1">
          <div className="flex items-center justify-center gap-2">
            <LoaderIcon className="h-3.5 w-3.5 text-white/50 animate-spin" />
            <span className="text-sm font-medium text-white/80">
              Generating {isImage ? 'image' : 'text'}…
            </span>
          </div>
          {job?.prompt && (
            <p className="text-xs text-white/30 max-w-sm mx-auto line-clamp-2">"{job.prompt}"</p>
          )}
        </div>
        <Button
          variant="ghost" size="sm" onClick={onCancel}
          className="h-7 gap-1.5 px-3 text-xs text-white/25 hover:text-white/60 hover:bg-white/5 cursor-pointer"
        >
          <XIcon className="h-3 w-3" /> Cancel
        </Button>
      </div>
    </div>
  );
}

// ── Image result ─────────────────────────────────────────────────
function ImageResult({ job, onReset }: { job: Job; onReset: () => void }) {
  const { copied, copy } = useCopy(job.result!);
  const [sharing, setSharing] = useState(false);

  const handleDownload = useCallback(async () => {
    try {
      const res = await fetch(job.result!);
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ai-image-${job.id.slice(0, 8)}.jpg`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      window.open(job.result!, '_blank');
    }
  }, [job]);

  const handleShare = useCallback(async () => {
    if (navigator.share) {
      setSharing(true);
      try { await navigator.share({ title: 'AI Generated Image', text: job.prompt, url: job.result! }); }
      catch { /* user cancelled */ }
      finally { setSharing(false); }
    } else {
      copy();
    }
  }, [job, copy]);

  const scrollToResults = () => {
    document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-3">
      {/* Image */}
      <div className="rounded-3xl overflow-hidden border border-white/10 bg-black/20" style={{ maxHeight: '62vh' }}>
        <RetryImage
          src={job.result!}
          alt={job.prompt}
          className="w-full block object-contain"
          skeletonClassName="aspect-square"
        />
      </div>

      {/* Actions row */}
      <div className="flex items-center gap-2 flex-wrap">
        {/* Utility actions */}
        <div className="flex items-center gap-1.5 flex-1">
          <Button
            size="sm" variant="ghost" onClick={handleDownload}
            className="h-8 gap-1.5 px-3 text-xs text-white/50 hover:text-white hover:bg-white/10 rounded-xl cursor-pointer"
          >
            <DownloadIcon className="h-3.5 w-3.5" /> Download
          </Button>
          <Button
            size="sm" variant="ghost" onClick={copy}
            className="h-8 gap-1.5 px-3 text-xs text-white/50 hover:text-white hover:bg-white/10 rounded-xl cursor-pointer"
          >
            {copied ? <CheckIcon className="h-3.5 w-3.5 text-emerald-400" /> : <CopyIcon className="h-3.5 w-3.5" />}
            {copied ? 'Copied!' : 'Copy URL'}
          </Button>
          <Button
            size="sm" variant="ghost" onClick={handleShare} disabled={sharing}
            className="h-8 gap-1.5 px-3 text-xs text-white/50 hover:text-white hover:bg-white/10 rounded-xl cursor-pointer"
          >
            <ShareIcon className="h-3.5 w-3.5" /> Share
          </Button>
          <Button
            size="sm" variant="ghost"
            onClick={() => window.open(job.result!, '_blank')}
            className="h-8 w-8 p-0 text-white/50 hover:text-white hover:bg-white/10 rounded-xl cursor-pointer"
          >
            <ExternalLinkIcon className="h-3.5 w-3.5" />
          </Button>
        </div>

        {/* Primary CTA */}
        <Button
          onClick={onReset} size="sm"
          className="h-8 gap-1.5 px-4 text-xs bg-white text-black hover:bg-white/90 rounded-xl cursor-pointer flex-shrink-0"
        >
          <PlusIcon className="h-3.5 w-3.5" /> New generation
        </Button>
      </div>

      {/* Guide hint */}
      <div className="flex items-center justify-between px-1 pt-0.5">
        <p className="text-[11px] text-white/25 leading-relaxed truncate mr-4">
          ✓ Saved to your gallery · Scroll down to browse all images
        </p>
        <button
          onClick={scrollToResults}
          className="flex items-center gap-1 text-[11px] text-white/30 hover:text-white/60 transition-colors cursor-pointer flex-shrink-0"
        >
          <ChevronDownIcon className="h-3 w-3" /> View gallery
        </button>
      </div>
    </div>
  );
}

// ── Text result ──────────────────────────────────────────────────
function TextResult({ job, onReset }: { job: Job; onReset: () => void }) {
  const { copied, copy } = useCopy(job.result!);

  const handleDownload = useCallback(() => {
    const blob = new Blob([job.result!], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-text-${job.id.slice(0, 8)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }, [job]);

  const scrollToResults = () => {
    document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="space-y-3">
      {/* Scrollable text card */}
      <div className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md overflow-hidden">
        <div className="px-5 py-3 border-b border-white/10 flex items-center gap-2">
          <FileTextIcon className="h-3.5 w-3.5 text-white/30 flex-shrink-0" />
          <p className="text-xs text-white/35 leading-relaxed line-clamp-1 flex-1">"{job.prompt}"</p>
        </div>
        <div className="px-5 py-4 max-h-[52vh] overflow-y-auto scroll-smooth [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb:hover]:bg-white/20">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children }) => <p className="text-sm text-white/80 leading-relaxed mb-3 last:mb-0">{children}</p>,
              strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
              em: ({ children }) => <em className="italic text-white/70">{children}</em>,
              h1: ({ children }) => <h1 className="text-base font-bold mb-2 mt-4 first:mt-0 text-white">{children}</h1>,
              h2: ({ children }) => <h2 className="text-sm font-semibold mb-2 mt-3 first:mt-0 text-white/90">{children}</h2>,
              h3: ({ children }) => <h3 className="text-sm font-medium mb-1 mt-2 first:mt-0 text-white/80">{children}</h3>,
              ul: ({ children }) => <ul className="list-disc list-inside space-y-1 mb-3 text-sm text-white/75">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal list-inside space-y-1 mb-3 text-sm text-white/75">{children}</ol>,
              li: ({ children }) => <li className="leading-relaxed">{children}</li>,
              code: ({ children }) => <code className="bg-white/10 rounded px-1.5 py-0.5 text-xs font-mono text-white/70">{children}</code>,
              blockquote: ({ children }) => (
                <blockquote className="border-l-2 border-white/20 pl-3 italic text-white/40 mb-3 text-sm">{children}</blockquote>
              ),
              hr: () => <hr className="border-white/10 my-3" />,
            }}
          >
            {job.result!}
          </ReactMarkdown>
        </div>
      </div>

      {/* Actions row */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 flex-1">
          <Button
            size="sm" variant="ghost" onClick={copy}
            className="h-8 gap-1.5 px-3 text-xs text-white/50 hover:text-white hover:bg-white/10 rounded-xl cursor-pointer"
          >
            {copied ? <CheckIcon className="h-3.5 w-3.5 text-emerald-400" /> : <CopyIcon className="h-3.5 w-3.5" />}
            {copied ? 'Copied!' : 'Copy text'}
          </Button>
          <Button
            size="sm" variant="ghost" onClick={handleDownload}
            className="h-8 gap-1.5 px-3 text-xs text-white/50 hover:text-white hover:bg-white/10 rounded-xl cursor-pointer"
          >
            <DownloadIcon className="h-3.5 w-3.5" /> Download .txt
          </Button>
        </div>
        <Button
          onClick={onReset} size="sm"
          className="h-8 gap-1.5 px-4 text-xs bg-white text-black hover:bg-white/90 rounded-xl cursor-pointer flex-shrink-0"
        >
          <PlusIcon className="h-3.5 w-3.5" /> New generation
        </Button>
      </div>

      {/* Guide hint */}
      <div className="flex items-center justify-between px-1 pt-0.5">
        <p className="text-[11px] text-white/25 leading-relaxed truncate mr-4">
          ✓ Saved to your text feed · Scroll down to see all generations
        </p>
        <button
          onClick={scrollToResults}
          className="flex items-center gap-1 text-[11px] text-white/30 hover:text-white/60 transition-colors cursor-pointer flex-shrink-0"
        >
          <ChevronDownIcon className="h-3 w-3" /> View feed
        </button>
      </div>
    </div>
  );
}

// ── Main ─────────────────────────────────────────────────────────
export function PromptHero({ jobs, onCreateJob, onCancelJob, onModeChange, retryTrigger }: PromptHeroProps) {
  const [pendingJobId, setPendingJobId] = useState<string | null>(null);
  const [resultJob, setResultJob] = useState<Job | null>(null);
  const { visible, transition } = useFadeTransition();

  const mode: Mode = pendingJobId ? 'generating' : resultJob ? 'result' : 'idle';

  useEffect(() => { onModeChange?.(mode === 'idle'); }, [mode, onModeChange]);

  // Watch pending job for completion/failure
  useEffect(() => {
    if (!pendingJobId) return;
    const job = jobs.find((j) => j.id === pendingJobId);
    if (!job) return;
    if (job.status === JobStatus.COMPLETED && job.result) {
      transition(() => { setResultJob(job); setPendingJobId(null); });
    } else if (job.status === JobStatus.FAILED || job.status === JobStatus.CANCELLED) {
      transition(() => { setPendingJobId(null); });
    }
  }, [jobs, pendingJobId, transition]);

  // When a retry is triggered from history, enter generating mode for that job
  useEffect(() => {
    if (!retryTrigger) return;
    transition(() => { setResultJob(null); setPendingJobId(retryTrigger.jobId); });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retryTrigger?.key]);

  const handleSubmit = async (input: CreateJobInput) => {
    const job = await onCreateJob(input);
    transition(() => { setResultJob(null); setPendingJobId(job.id); });
  };

  const handleCancel = (id: string) => {
    onCancelJob(id);
    transition(() => { setPendingJobId(null); });
  };

  const otherActiveJobs = jobs.filter(
    (j) => j.id !== pendingJobId &&
      (j.status === JobStatus.PENDING || j.status === JobStatus.GENERATING)
  );

  return (
    <div className={cn('transition-opacity duration-200 space-y-3', visible ? 'opacity-100' : 'opacity-0')}>
      {mode === 'idle' && <PromptForm onSubmit={handleSubmit} />}

      {mode === 'generating' && (
        <GeneratingCard
          job={pendingJobId ? jobs.find((j) => j.id === pendingJobId) : undefined}
          onCancel={() => handleCancel(pendingJobId!)}
        />
      )}

      {mode === 'result' && resultJob?.type === JobType.IMAGE && (
        <ImageResult job={resultJob} onReset={() => transition(() => { setResultJob(null); setPendingJobId(null); })} />
      )}

      {mode === 'result' && resultJob?.type === JobType.TEXT && (
        <TextResult job={resultJob} onReset={() => transition(() => { setResultJob(null); setPendingJobId(null); })} />
      )}

      {otherActiveJobs.length > 0 && (
        <ActiveJobs jobs={otherActiveJobs} onCancel={onCancelJob} />
      )}
    </div>
  );
}
