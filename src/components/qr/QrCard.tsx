import { useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Download, Power, RefreshCw, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { qrUrl, qrLabels, type StudioQr } from '@/lib/qr';
import { businessError } from '@/lib/bookings';
import { useRefreshAdmin, useStudioSettings } from '@/lib/admin-settings';
import { saveBlob } from '@/lib/delivery';
export default function QrCard({ qr, color, size, available, count, selected, onSelect, onEdit }: { qr: StudioQr; color: string; size: number; available: boolean; count: number; selected: boolean; onSelect: () => void; onEdit: () => void }) {
  const ref = useRef<HTMLDivElement>(null), refresh = useRefreshAdmin();
  const [busy, setBusy] = useState(false);
  const origin = useStudioSettings().data?.app_origin;
  async function action(name: string) {
    if (name === 'rotation' && !window.confirm('Changer le QR ? Tous les anciens QR imprimés pour cette destination deviendront invalides.')) return;
    setBusy(true); try { const result = await supabase.rpc('hope_qr_action', { p_id: qr.id, p_action: name }); if (result.error) throw result.error; await refresh(); toast.success('QR mis à jour.'); } catch (e) { toast.error(businessError(e)); } finally { setBusy(false); }
  }
  async function exportImage(png: boolean) {
    const svg = ref.current?.querySelector('svg'); if (!svg) return;
    const blob = new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml;charset=utf-8' });
    if (!png) { saveBlob(blob, 'qr-' + qr.id + '.svg'); return; }
    const url = URL.createObjectURL(blob);
    try {
      const image = new Image(); image.src = url;
      await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('Export PNG indisponible.')); });
      const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 1024;
      const context = canvas.getContext('2d'); if (!context) throw new Error('Export PNG indisponible.');
      context.fillStyle = '#ffffff'; context.fillRect(0,0,1024,1024); context.drawImage(image,0,0,1024,1024);
      const pngBlob = await new Promise<Blob>((resolve,reject) => canvas.toBlob(b => b ? resolve(b) : reject(new Error('Export PNG indisponible.')), 'image/png'));
      saveBlob(pngBlob, 'qr-' + qr.id + '.png');
    } catch (e) { toast.error(businessError(e)); } finally { URL.revokeObjectURL(url); }
  }
  return <article className="rounded-3xl border bg-card p-5"><header className="flex items-start justify-between gap-3"><div><p className="text-xs text-primary">{qrLabels[qr.source_type]} · {available ? 'Disponible' : qr.actif ? 'Destination indisponible' : 'Désactivé'}</p><h2 className="mt-2 font-semibold">{qr.titre}</h2></div><input type="checkbox" aria-label={'Sélectionner ' + qr.titre} checked={selected} disabled={!available} onChange={onSelect} className="mt-1 h-5 w-5 accent-[hsl(var(--primary))]" /></header><div ref={ref} className="mx-auto my-5 w-fit max-w-full rounded-2xl bg-white p-3 [&_svg]:h-auto [&_svg]:max-w-full"><QRCodeSVG value={qrUrl(qr.token, origin)} size={size} fgColor={color} bgColor="#ffffff" level="H" marginSize={2} /></div><p className="text-center text-sm"><strong className="text-primary">{count}</strong> ouverture(s) sur la période</p><p className="mt-3 break-all rounded-xl bg-muted/40 p-3 text-[10px] text-muted-foreground">{qrUrl(qr.token, origin)}</p><div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" size="sm" className="rounded-xl bg-transparent" onClick={() => { void navigator.clipboard.writeText(qrUrl(qr.token, origin)).then(() => toast.success('Lien copié.'), () => toast.error('Copie impossible.')); }}><Copy size={14} />Lien</Button><Button variant="outline" size="sm" className="rounded-xl bg-transparent" onClick={() => void exportImage(false)}><Download size={14} />SVG</Button><Button variant="outline" size="sm" className="rounded-xl bg-transparent" onClick={() => void exportImage(true)}>PNG</Button><Button variant="outline" size="sm" className="rounded-xl bg-transparent" onClick={onEdit}><Pencil size={14} />Nom</Button><Button disabled={busy} variant="outline" size="sm" className="rounded-xl bg-transparent" onClick={() => void action(qr.actif ? 'desactiver' : 'activer')}><Power size={14} />{qr.actif ? 'Désactiver' : 'Activer'}</Button><Button disabled={busy} variant="outline" size="sm" className="rounded-xl bg-transparent" onClick={() => void action('rotation')}><RefreshCw size={14} />Renouveler</Button></div></article>;
}
