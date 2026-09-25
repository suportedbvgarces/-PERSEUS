import React from 'react';
import { cn } from '@/biblioteca/utils';

export function Select({ children, className, ...props }) {
  return <select className={cn('w-full border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white', className)} {...props}>{children}</select>;
}