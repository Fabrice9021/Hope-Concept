import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
export default function BusinessPrint({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  useEffect(() => { window.addEventListener('afterprint', onClose); const frame = requestAnimationFrame(() => requestAnimationFrame(() => window.print())); return () => { cancelAnimationFrame(frame); window.removeEventListener('afterprint', onClose); }; }, [onClose]);
  return createPortal(<div id="hope-business-print" className="hidden bg-white p-8 text-slate-900 print:block"><style>{'@media print { @page { margin: 15mm; } body > *:not(#hope-business-print) { display:none!important; } #hope-business-print { display:block!important; background:white!important; color:#162333!important; } }'}</style>{children}</div>, document.body);
}
