import { StudioName } from '@/components/Brand';
import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { dateLabel } from '@/lib/equipment';

export default function FinancePrint({title,children,onClose}:{title:string;children:ReactNode;onClose:()=>void}) {
  useEffect(()=>{window.addEventListener('afterprint',onClose);const frame=requestAnimationFrame(()=>requestAnimationFrame(()=>window.print()));return()=>{cancelAnimationFrame(frame);window.removeEventListener('afterprint',onClose);};},[onClose]);
  return createPortal(<div id="hope-finance-print" className="hidden bg-white p-6 text-slate-900 print:block"><style>{`@media print { @page { margin: 12mm; } body > *:not(#hope-finance-print) { display:none!important; } #hope-finance-print { display:block!important; background:white!important; color:#162333!important; } #hope-finance-print tr { break-inside:avoid; } }`}</style><h1 className="text-2xl font-bold"><StudioName /></h1><h2 className="my-3 text-lg">{title}</h2><p className="mb-6 text-xs">Édité le {dateLabel(new Date().toISOString())} · Lubumbashi · Montants consolidés en USD</p>{children}</div>,document.body);
}
