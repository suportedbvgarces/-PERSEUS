import React from 'react';

export function Alert({ children, variant = 'default', className }) {
  const variants = {
    default: 'bg-blue-50 border-blue-200 text-blue-800',
    destructive: 'bg-red-50 border-red-200 text-red-800',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800',
    warning: 'bg-amber-50 border-amber-200 text-amber-800',
  };
  return <div className={'border rounded-lg p-4 ' + variants[variant] + ' ' + (className || '')}>{children}</div>;
}
export function AlertTitle({ children }) { return <h4 className="font-bold mb-1">{children}</h4>; }
export function AlertDescription({ children }) { return <div className="text-sm">{children}</div>; }