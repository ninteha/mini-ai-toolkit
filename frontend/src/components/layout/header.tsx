"use client";

import { ImageIcon, FileTextIcon, ClockIcon, SparklesIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface HeaderProps {
  activeTab: string;
  onNavigate: (tab: string) => void;
  onGenerate: () => void;
}

const NAV = [
  { key: 'images', label: 'Images', icon: ImageIcon },
  { key: 'text',   label: 'Text',   icon: FileTextIcon },
  { key: 'history',label: 'History',icon: ClockIcon },
] as const;

export function Header({ activeTab, onNavigate, onGenerate }: HeaderProps) {
  return (
    <div className="fixed top-2 left-0 right-0 z-50 flex justify-center px-4">
      <header className="w-full max-w-2xl flex h-11 items-center justify-between px-4 rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md gap-3">

        {/* Logo */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <div className="h-5 w-5 rounded bg-foreground flex items-center justify-center">
            <span className="text-background font-bold text-[10px]">AI</span>
          </div>
          <span className="text-sm font-semibold tracking-tight hidden sm:block">
            Mini AI Toolkit
          </span>
        </div>

        {/* Nav — same glass pill style as prompt-form tabs */}
        <nav className="flex items-center gap-0.5 bg-white/5 border border-white/10 rounded-2xl p-1">
          {NAV.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => onNavigate(key)}
              className={cn(
                'flex items-center gap-1.5 h-6 px-3 rounded-xl text-xs transition-all duration-150 cursor-pointer',
                activeTab === key
                  ? 'bg-white/15 text-white'
                  : 'text-white/40 hover:text-white/70 hover:bg-white/8'
              )}
            >
              <Icon className="h-3 w-3" />
              <span className="hidden sm:inline">{label}</span>
            </button>
          ))}
        </nav>

        {/* Generate CTA */}
        <button
          onClick={onGenerate}
          className="flex items-center gap-1.5 h-7 px-3 rounded-xl text-xs bg-white text-black font-medium hover:bg-white/90 transition-colors cursor-pointer flex-shrink-0"
        >
          <SparklesIcon className="h-3 w-3" />
          <span className="hidden sm:inline">Generate</span>
        </button>
      </header>
    </div>
  );
}
