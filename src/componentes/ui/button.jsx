import React from 'react';
import { cn } from '@/biblioteca/utils';

export function Button({ children, variant = 'default', size = 'default', className, ...props }) {
  const variants = {
    default: 'bg-slate-900 text-white hover:bg-slate-800',
    destructive: 'bg-red-500 text-white hover:bg-red-600',
    outline: 'border border-slate-300 text-slate-700 hover:bg-slate-50',
    secondary: 'bg-slate-200 text-slate-700 hover:bg-slate-300',
    ghost: 'hover:bg-slate-100 text-slate-700',
    link: 'text-blue-600 underline-offset-4 hover:underline',
  };
  const sizes = { default: 'px-4 py-2', sm: 'px-3 py-1 text-sm', lg: 'px-6 py-3 text-lg', icon: 'p-2' };
  return <button className={cn('rounded-lg font-medium transition-colors disabled:opacity-50', variants[variant], sizes[size], className)} {...props}>{children}</button>;
}