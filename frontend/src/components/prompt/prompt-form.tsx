'use client';

import { useState } from 'react';
import { JobType, ImageParameters, TextParameters, CreateJobInput } from '@/types';
import { ParameterPanel } from './parameter-panel';
import { enhancePrompt } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { ImageIcon, FileTextIcon, SlidersHorizontalIcon, SparklesIcon, ArrowRightIcon, LoaderIcon } from 'lucide-react';

interface PromptFormProps {
  onSubmit: (input: CreateJobInput) => Promise<void>;
}

const defaultImageParams: ImageParameters = { width: 1024, height: 1024, model: 'flux' };
const defaultTextParams: TextParameters = { temperature: 0.7, maxTokens: 1024 };

export function PromptForm({ onSubmit }: PromptFormProps) {
  const [prompt, setPrompt] = useState('');
  const [type, setType] = useState<JobType>(JobType.IMAGE);
  const [parameters, setParameters] = useState<ImageParameters | TextParameters>(defaultImageParams);
  const [showParams, setShowParams] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [enhancing, setEnhancing] = useState(false);
  const [enhancedPrompt, setEnhancedPrompt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleTypeChange = (newType: string) => {
    const t = newType as JobType;
    setType(t);
    setParameters(t === JobType.IMAGE ? defaultImageParams : defaultTextParams);
    setEnhancedPrompt(null);
  };

  const handleEnhance = async () => {
    if (!prompt.trim() || enhancing) return;
    setEnhancing(true);
    setError(null);
    try {
      const result = await enhancePrompt(prompt, type);
      setEnhancedPrompt(result.enhanced);
    } catch {
      setError('Failed to enhance prompt');
    } finally {
      setEnhancing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalPrompt = prompt.trim();
    if (!finalPrompt || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        prompt: enhancedPrompt ?? finalPrompt,
        type,
        parameters,
        enhance: false,
      });
      setPrompt('');
      setEnhancedPrompt(null);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create job');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md overflow-hidden">
      {/* Type tabs */}
      <div className="px-4 pt-3">
        <Tabs value={type} onValueChange={handleTypeChange}>
          <TabsList className="h-8 w-fit bg-white/5 border border-white/10">
            <TabsTrigger value={JobType.IMAGE} className="h-6 gap-1.5 px-3 text-xs data-[active]:bg-white/15 data-[active]:text-white text-white/40">
              <ImageIcon className="h-3 w-3" />
              Image
            </TabsTrigger>
            <TabsTrigger value={JobType.TEXT} className="h-6 gap-1.5 px-3 text-xs data-[active]:bg-white/15 data-[active]:text-white text-white/40">
              <FileTextIcon className="h-3 w-3" />
              Text
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* Prompt textarea */}
      <div className="relative px-4 pt-2 pb-0">
        <Textarea
          value={prompt}
          onChange={(e) => {
            setPrompt(e.target.value);
            setEnhancedPrompt(null);
          }}
          placeholder={
            type === JobType.IMAGE
              ? 'Describe the image you want to generate...'
              : 'What would you like to write about...'
          }
          rows={3}
          className="resize-none border-0 shadow-none focus-visible:ring-0 px-0 text-sm bg-transparent text-white placeholder:text-white/30"
        />
      </div>

      {/* Enhanced prompt preview */}
      {enhancedPrompt && (
        <div className="mx-4 mb-3 rounded-xl bg-white/5 border border-white/10 px-3 py-2">
          <p className="text-[11px] font-medium text-white/40 mb-1">Enhanced</p>
          <p className="text-xs text-white/80 leading-relaxed">{enhancedPrompt}</p>
        </div>
      )}

      <div className="mx-4 h-px bg-white/10" />

      {/* Parameters panel — animated open/close via grid-rows transition */}
      <div className={cn(
        'grid transition-all duration-300 ease-in-out',
        showParams ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
      )}>
        <div className="overflow-hidden">
          <div className="px-4 py-3">
            <ParameterPanel type={type} parameters={parameters} onChange={setParameters} />
          </div>
          <div className="mx-4 h-px bg-white/10" />
        </div>
      </div>

      {/* Actions bar */}
      <div className="flex items-center justify-between px-4 py-2.5">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowParams(!showParams)}
            className={cn('h-7 gap-1.5 px-2 text-xs text-white/50 hover:text-white hover:bg-white/10', showParams && 'text-white bg-white/10')}
          >
            <SlidersHorizontalIcon className="h-3 w-3" />
            Parameters
          </Button>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleEnhance}
            disabled={!prompt.trim() || enhancing}
            className="h-7 gap-1.5 px-2 text-xs text-white/50 hover:text-white hover:bg-white/10 disabled:text-white/20"
          >
            {enhancing
              ? <LoaderIcon className="h-3 w-3 animate-spin" />
              : <SparklesIcon className="h-3 w-3" />
            }
            {enhancing ? 'Enhancing...' : 'Enhance'}
          </Button>
        </div>

        <Button
          type="submit"
          size="sm"
          disabled={!prompt.trim() || submitting}
          className="h-7 gap-1.5 px-3 text-xs bg-white text-black hover:bg-white/90 disabled:bg-white/20 disabled:text-white/40"
        >
          {submitting ? <LoaderIcon className="h-3 w-3 animate-spin" /> : <ArrowRightIcon className="h-3 w-3" />}
          {submitting ? 'Creating...' : 'Generate'}
        </Button>
      </div>

      {error && (
        <div className="mx-4 mb-3 rounded-xl bg-red-500/10 border border-red-500/20 px-3 py-2">
          <p className="text-xs text-red-400">{error}</p>
        </div>
      )}
    </form>
  );
}
