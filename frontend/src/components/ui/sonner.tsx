'use client';

import { Toaster as Sonner, ToasterProps } from 'sonner';

function Toaster({ ...props }: ToasterProps) {
  return (
    <Sonner
      theme="dark"
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            'group toast bg-white/10 backdrop-blur-md border border-white/10 text-white rounded-2xl shadow-lg',
          description: 'text-white/50',
          actionButton: 'bg-white text-black rounded-lg',
          cancelButton: 'bg-white/10 text-white/60 rounded-lg',
          success: 'border-emerald-500/30 bg-emerald-500/10',
          error: 'border-red-500/30 bg-red-500/10',
          warning: 'border-amber-500/30 bg-amber-500/10',
          info: 'border-white/10',
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
