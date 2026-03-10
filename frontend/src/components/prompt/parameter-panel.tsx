'use client';

import { JobType, ImageParameters, TextParameters } from '@/types';
import { IMAGE_STYLES, IMAGE_SIZES } from '@/lib/constants';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';

interface ParameterPanelProps {
  type: JobType;
  parameters: ImageParameters | TextParameters;
  onChange: (params: ImageParameters | TextParameters) => void;
}

const labelCls = 'text-[10px] font-medium text-white/40 uppercase tracking-widest';
const triggerCls = 'h-10 bg-white/5 border border-white/10 text-white/80 text-sm rounded-xl hover:bg-white/8 transition-colors cursor-pointer focus:ring-0 focus:ring-offset-0';
const contentCls = 'bg-zinc-950/90 backdrop-blur-xl border-white/10 text-white rounded-xl';
const itemCls = 'text-sm text-white/70 focus:bg-white/10 focus:text-white rounded-lg cursor-pointer';
const inputCls = 'h-10 bg-white/5 border border-white/10 text-white/80 placeholder:text-white/20 text-sm rounded-xl hover:bg-white/8 transition-colors focus-visible:ring-0 focus-visible:border-white/25';

export function ParameterPanel({ type, parameters, onChange }: ParameterPanelProps) {
  if (type === JobType.IMAGE) {
    const p = parameters as ImageParameters;
    const currentSize = IMAGE_SIZES.find(s => s.width === p.width && s.height === p.height) ?? IMAGE_SIZES[2];

    return (
      <div className="grid grid-cols-2 gap-3">
        {/* Size */}
        <div className="space-y-2">
          <Label className={labelCls}>Size</Label>
          <Select
            value={`${currentSize.width}x${currentSize.height}`}
            onValueChange={(val) => {
              const size = IMAGE_SIZES.find(s => `${s.width}x${s.height}` === val);
              if (size) onChange({ ...p, width: size.width, height: size.height });
            }}
          >
            <SelectTrigger className={triggerCls}><SelectValue /></SelectTrigger>
            <SelectContent className={contentCls}>
              {IMAGE_SIZES.map(size => (
                <SelectItem key={size.label} value={`${size.width}x${size.height}`} className={itemCls}>
                  {size.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Style */}
        <div className="space-y-2">
          <Label className={labelCls}>Style</Label>
          <Select
            value={p.style ?? 'none'}
            onValueChange={(val) => onChange({ ...p, style: val === 'none' ? undefined : val })}
          >
            <SelectTrigger className={triggerCls}><SelectValue placeholder="None" /></SelectTrigger>
            <SelectContent className={contentCls}>
              <SelectItem value="none" className={itemCls}>None</SelectItem>
              {IMAGE_STYLES.map(style => (
                <SelectItem key={style} value={style} className={`${itemCls} capitalize`}>{style}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Seed */}
        <div className="space-y-2 col-span-2">
          <Label className={labelCls}>Seed <span className="normal-case text-white/20 ml-1">optional — leave blank for random</span></Label>
          <Input
            type="number"
            value={p.seed ?? ''}
            onChange={(e) => onChange({ ...p, seed: e.target.value ? Number(e.target.value) : undefined })}
            placeholder="Random"
            className={inputCls}
          />
        </div>
      </div>
    );
  }

  // ── Text parameters ─────────────────────────────────────────────
  const p = parameters as TextParameters;

  return (
    <div className="grid grid-cols-2 gap-3">
      {/* Max Tokens */}
      <div className="space-y-2">
        <Label className={labelCls}>Max Tokens</Label>
        <Input
          type="number"
          min={64} max={4096} step={64}
          value={p.maxTokens ?? 1024}
          onChange={(e) => onChange({ ...p, maxTokens: Math.max(64, Math.min(4096, Number(e.target.value))) })}
          className={inputCls}
        />
        <p className="text-[10px] text-white/20">64 – 4096 tokens</p>
      </div>

    </div>
  );
}
