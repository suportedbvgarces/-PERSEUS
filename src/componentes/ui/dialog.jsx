import React from 'react';

export function Dialog({ open, onOpenChange, children }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={() => onOpenChange(false)} />
      <div className="relative bg-white rounded-xl shadow-xl w-full max-w-lg">{children}</div>
    </div>
  );
}
export function DialogContent({ children, className }) { return <div className={className}>{children}</div>; }
export function DialogHeader({ children }) { return <div className="px-6 py-4 border-b">{children}</div>; }
export function DialogTitle({ children }) { return <h2 className="font-bold text-lg">{children}</h2>; }
export function DialogFooter({ children }) { return <div className="px-6 py-4 border-t flex justify-end gap-2">{children}</div>; }