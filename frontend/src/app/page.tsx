'use client';

import { Header } from '@/components/layout/header';
import { PromptHero } from '@/components/prompt/prompt-hero';
import { ResultsTabs } from '@/components/results/results-tabs';
import { Typewriter } from '@/components/ui/typewriter';
import { useJobs } from '@/hooks/use-jobs';
import { useState, useCallback, useRef } from 'react';

export default function Home() {
  const { jobs, loading, isLoadingMore, hasMore, loadMore, createJob, cancelJob, retryJob } = useJobs();
  const [heroIdle, setHeroIdle] = useState(true);
  const [activeTab, setActiveTab] = useState('images');
  // retryTrigger carries the jobId to watch + a key so same jobId re-triggers
  const [retryTrigger, setRetryTrigger] = useState<{ jobId: string; key: number } | null>(null);
  const retryKeyRef = useRef(0);

  const scrollToHero = useCallback(() => {
    document.getElementById('hero-section')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const scrollToResults = useCallback((tab: string) => {
    setActiveTab(tab);
    document.getElementById('results-section')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleRetry = useCallback(async (id: string) => {
    await retryJob(id);
    retryKeyRef.current += 1;
    setRetryTrigger({ jobId: id, key: retryKeyRef.current });
    document.getElementById('hero-section')?.scrollIntoView({ behavior: 'smooth' });
  }, [retryJob]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header onGenerate={scrollToHero} onNavigate={scrollToResults} activeTab={activeTab} />

      {/* Hero — full viewport with video background */}
      <section id="hero-section" className="relative flex items-center justify-center min-h-screen pt-16 pb-12 overflow-hidden">

        {/* Video background */}
        <video
          autoPlay muted loop playsInline
          poster="/hero-first-frame.jpg"
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src="/hero-video.mp4" type="video/mp4" />
        </video>

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/40 to-black" />

        {/* Content */}
        <div className="relative z-10 w-full max-w-2xl px-6 space-y-6">
          <div className={`text-center space-y-3 transition-all duration-300 ${heroIdle ? 'opacity-100 max-h-40' : 'opacity-0 max-h-0 overflow-hidden pointer-events-none'}`}>
            <p className="text-sm font-medium tracking-widest uppercase text-white/50">
              Your AI-powered creative studio
            </p>
            <h1 className="text-5xl font-extrabold tracking-tight leading-tight text-white">
              <Typewriter />
            </h1>
          </div>

          <PromptHero
            jobs={jobs}
            onCreateJob={createJob}
            onCancelJob={cancelJob}
            onModeChange={setHeroIdle}
            retryTrigger={retryTrigger}
          />
        </div>
      </section>

      {/* Results */}
      <div id="results-section" className="px-6 pb-12">
        <ResultsTabs
          jobs={jobs}
          onRetry={handleRetry}
          initialLoading={loading}
          loadMore={loadMore}
          hasMore={hasMore}
          isLoadingMore={isLoadingMore}
          activeTab={activeTab}
          onTabChange={setActiveTab}
        />
      </div>
    </div>
  );
}
