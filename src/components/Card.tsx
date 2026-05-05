import React from 'react';
import { cn } from '../lib/utils';

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn('rounded-3xl border border-slate-200 bg-white shadow-sm overflow-hidden', className)}>
      {children}
    </div>
  );
}
