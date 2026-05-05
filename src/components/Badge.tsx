import React from 'react';
import { cn } from '../lib/utils';

export function Badge({ 
  className, 
  variant = 'default', 
  children 
}: { 
  className?: string; 
  variant?: 'default' | 'success' | 'warning' | 'error' | 'outline' | 'info';
  children: React.ReactNode 
}) {
  const variants = {
    default: 'bg-slate-100 text-slate-800',
    success: 'bg-emerald-100 text-emerald-600 border-emerald-100',
    warning: 'bg-amber-100 text-amber-600 border-amber-100',
    error: 'bg-rose-100 text-rose-600 border-rose-100',
    info: 'bg-blue-100 text-blue-600 border-blue-100',
    outline: 'border border-slate-200 text-slate-600',
  };

  return (
    <span className={cn(
      'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium border transition-all',
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
}
