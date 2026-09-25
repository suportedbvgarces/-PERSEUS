import React from 'react';
import { cn } from '@/biblioteca/utils';

export function Input({ className, ...props }) {
  return <input className={cn('w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900', className)} {...props} />;
}