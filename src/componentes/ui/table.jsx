import React from 'react';

export function Table({ children, className }) { return <table className={'w-full ' + (className || '')}>{children}</table>; }
export function TableHeader({ children }) { return <thead>{children}</thead>; }
export function TableBody({ children }) { return <tbody>{children}</tbody>; }
export function TableRow({ children }) { return <tr>{children}</tr>; }
export function TableHead({ children }) { return <th className="text-left p-3 border-b bg-slate-50 text-xs font-semibold text-slate-600 uppercase">{children}</th>; }
export function TableCell({ children }) { return <td className="p-3 border-b text-sm">{children}</td>; }