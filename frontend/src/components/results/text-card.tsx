'use client';

import { useState } from 'react';
import { Job } from '@/types';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import { CopyIcon, CheckIcon, ChevronDownIcon, ChevronUpIcon, RotateCcwIcon, FileTextIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface TextCardProps {
  job: Job;
  onRetry: (id: string) => void;
}

export function TextCard({ job, onRetry }: TextCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const text = job.result ?? '';
  const isLong = text.length > 400;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md overflow-hidden">
      {/* Prompt header */}
      <div className="px-4 py-3 border-b border-white/10 flex items-start gap-2">
        <FileTextIcon className="h-3.5 w-3.5 text-white/25 flex-shrink-0 mt-0.5" />
        <div className="flex-1 min-w-0">
          <p className="text-xs text-white/50 leading-relaxed">{job.prompt}</p>
          {job.enhancedPrompt && (
            <p className="text-[11px] text-white/25 mt-0.5 leading-relaxed italic truncate">
              ✦ {job.enhancedPrompt}
            </p>
          )}
        </div>
      </div>

      {/* Generated text */}
      <div className={cn('px-4 pt-4 pb-0 relative', !expanded && isLong && 'overflow-hidden')}>
        <div className={cn(!expanded && isLong && 'max-h-40 overflow-hidden')}>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              p: ({ children }) => <p className="text-sm text-white/75 leading-relaxed mb-3 last:mb-0">{children}</p>,
              strong: ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
              em: ({ children }) => <em className="italic text-white/60">{children}</em>,
              h1: ({ children }) => <h1 className="text-base font-bold mb-2 mt-3 first:mt-0 text-white">{children}</h1>,
              h2: ({ children }) => <h2 className="text-sm font-semibold mb-2 mt-3 first:mt-0 text-white/90">{children}</h2>,
              h3: ({ children }) => <h3 className="text-sm font-medium mb-1 mt-2 first:mt-0 text-white/80">{children}</h3>,
              ul: ({ children }) => <ul className="list-disc list-inside space-y-1 mb-3 text-sm text-white/70">{children}</ul>,
              ol: ({ children }) => <ol className="list-decimal list-inside space-y-1 mb-3 text-sm text-white/70">{children}</ol>,
              li: ({ children }) => <li className="leading-relaxed">{children}</li>,
              code: ({ children, className }) => {
                const isBlock = className?.includes('language-');
                return isBlock
                  ? <code className="block bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono mb-3 overflow-x-auto text-white/60">{children}</code>
                  : <code className="bg-white/10 rounded px-1.5 py-0.5 text-xs font-mono text-white/60">{children}</code>;
              },
              blockquote: ({ children }) => (
                <blockquote className="border-l-2 border-white/15 pl-3 italic text-white/35 mb-3 text-sm">{children}</blockquote>
              ),
              hr: () => <hr className="border-white/10 my-3" />,
              a: ({ children, href }) => (
                <a href={href} target="_blank" rel="noopener noreferrer" className="text-white/70 underline underline-offset-2 hover:text-white cursor-pointer">
                  {children}
                </a>
              ),
            }}
          >
            {text}
          </ReactMarkdown>
        </div>
        {!expanded && isLong && (
          <div className="absolute bottom-0 left-0 right-0 h-14 bg-gradient-to-t from-[rgba(255,255,255,0.03)] to-transparent pointer-events-none" />
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between px-4 py-2.5 mt-2 border-t border-white/5">
        <div className="flex items-center gap-1.5">
          {isLong && (
            <Button
              variant="ghost" size="sm"
              onClick={() => setExpanded(!expanded)}
              className="h-7 gap-1.5 px-2.5 text-xs text-white/30 hover:text-white/70 hover:bg-white/5 rounded-lg cursor-pointer"
            >
              {expanded ? <ChevronUpIcon className="h-3 w-3" /> : <ChevronDownIcon className="h-3 w-3" />}
              {expanded ? 'Collapse' : 'Expand'}
            </Button>
          )}
          <span className="text-[11px] text-white/20">{formatDate(job.createdAt)}</span>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost" size="sm"
            onClick={() => onRetry(job.id)}
            className="h-7 w-7 p-0 text-white/25 hover:text-white/60 hover:bg-white/5 rounded-lg cursor-pointer"
          >
            <RotateCcwIcon className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost" size="sm"
            onClick={handleCopy}
            className="h-7 gap-1.5 px-2.5 text-xs text-white/30 hover:text-white/70 hover:bg-white/5 rounded-lg cursor-pointer"
          >
            {copied ? <CheckIcon className="h-3 w-3 text-emerald-400" /> : <CopyIcon className="h-3 w-3" />}
            {copied ? 'Copied' : 'Copy'}
          </Button>
        </div>
      </div>
    </div>
  );
}
