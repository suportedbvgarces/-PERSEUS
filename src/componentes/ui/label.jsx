import React from 'react';
import { cn } from '@/biblioteca/utils';

export function Label({ children, className, ...props }) {
  return <label className={cn('block text-sm font-medium mb-1', className)} {...props}>{children}</label>;
}