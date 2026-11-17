import { StudioName } from '@/components/Brand';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { QRCodeSVG } from 'qrcode.react';
import { currentValue, dateLabel, money, stateLabels, type Equipment } from '@/lib/equipment';

export default function EquipmentPrint({ items, mode, onClose }: { items: Equipment[]; mode: 'inventory' | 'labels'; onClose: () => void }) {
  useEffect(() => {
    const close = () => onClose();
    window.addEventListener('afterprint', close);
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
    return () => { cancelAnimationFrame(frame); window.removeEventListener('afterprint', close); };
  }, [onClose]);
  return createPortal(<div id="hope-print" className="hidden bg-white p-6 text-slate-900 print:block">
    <style>{`@media print { @page { margin: 12mm; } body > *:not(#hope-print) { display: none !important; } #hope-print { display: block !important; background: white !important; color: #162333 !important; } #hope-print tr, #hope-print article { break-inside: avoid; } }`}</style>
    <h1 className="mb-2 text-2xl font-bold"><StudioName /></h1><p className="mb-7 text-sm">{mode === 'inventory' ? 'Inventaire du patrimoine' : 'Étiquettes d’inventaire'} · {dateLabel(new Date().toISOString())}</p>
    {mode === 'labels' ? <div className="flex flex-wrap gap-4">{items.map(e => <article key={e.id} className="flex h-[5cm] w-[5cm] flex-col items-center justify-center rounded-xl border border-slate-300 p-3 text-center"><p className="mb-2 text-[9px] font-bold tracking-widest"><StudioName /></p><QRCodeSVG value={new URL('/admin/materiel/' + e.id, window.location.origin).href} size={95} level="M" marginSize={1} /><p className="mt-2 text-[9px] font-semibold">{e.nom}</p><p className="mt-1 text-[8px]">{e.numero_serie || e.id.slice(0, 8)}</p></article>)}</div> : <><table className="w-full border-collapse text-[10px]"><thead><tr>{['Équipement','Catégorie / État','Acquisition','Valeur actuelle','Localisation'].map(label => <th className="border-b-2 border-slate-300 p-2 text-left" key={label}>{label}</th>)}</tr></thead><tbody>{items.map(e => <tr key={e.id}><td className="border-b p-2 font-medium">{e.nom}<br /><span className="font-normal">{e.numero_serie}</span></td><td className="border-b p-2">{e.categorie.nom}<br />{stateLabels[e.etat]}</td><td className="border-b p-2">{money(Number(e.prix_acquisition),e.devise)}<br />{dateLabel(e.date_acquisition)}</td><td className="border-b p-2">{currentValue(e) === null ? 'Date à compléter' : money(currentValue(e)!,e.devise)}</td><td className="border-b p-2">{e.localisation || '—'}</td></tr>)}</tbody></table><div className="mt-6 text-sm">{(['USD','CDF'] as const).map(devise => { const rows = items.filter(e => e.devise === devise); return rows.length > 0 && <p key={devise}>{devise} — Acquisition : {money(rows.reduce((s,e) => s + Number(e.prix_acquisition),0),devise)} · Valeur calculable : {money(rows.reduce((s,e) => s + (currentValue(e) ?? 0),0),devise)}</p>; })}<p className="mt-3 text-xs">Les montants USD et CDF ne sont pas additionnés. Les équipements sans date d’acquisition et avec un prix renseigné sont exclus de la valeur calculable.</p></div></>}
  </div>, document.body);
}
