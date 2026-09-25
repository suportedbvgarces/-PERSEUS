import React from 'react';
import { cn } from '@/biblioteca/utils';

export function Card({ children, className }) {
  return <div className={cn('bg-white border border-slate-200 rounded-lg shadow-sm', className)}>{children}</div>;
}
export function CardHeader({ children, className }) { return <div className={cn('p-4 border-b', className)}>{children}</div>; }
export function CardTitle({ children, className }) { return <h3 className={cn('text-lg font-bold', className)}>{children}</h3>; }
export function CardContent({ children, className }) { return <div className={cn('p-4', className)}>{children}</div>; }