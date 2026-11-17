import { QRCodeSVG } from 'qrcode.react';
import { useCallback } from 'react';
import BusinessPrint from '@/components/bookings/BusinessPrint';
import { qrUrl, qrLabels, type StudioQr } from '@/lib/qr';
import { useStudioSettings, studioDefaults } from '@/lib/admin-settings';
export default function QrPrint({ codes, color, poster, onClose }: { codes: StudioQr[]; color: string; poster: boolean; onClose: () => void }) {
  const studio = useStudioSettings().data || studioDefaults;
  const close = useCallback(onClose, [onClose]);
  return <BusinessPrint onClose={close}><div className={poster ? 'space-y-8' : 'grid grid-cols-3 gap-4'}>{codes.map(q => <section key={q.id} className={'break-inside-avoid rounded-2xl border border-slate-300 p-5 text-center ' + (poster ? 'flex min-h-[240mm] flex-col items-center justify-center' : '')} style={poster ? { breakAfter: 'page' } : undefined}><p className={poster ? 'text-3xl font-bold' : 'text-sm font-bold'}>{studio.nom}</p><h2 className={poster ? 'my-8 text-2xl' : 'my-3 text-sm'}>{q.titre}</h2><div className="mx-auto w-fit bg-white p-3"><QRCodeSVG value={qrUrl(q.token, studio.app_origin)} size={poster ? 300 : 125} fgColor={color} bgColor="#ffffff" level="H" marginSize={2} /></div><p className="mt-4 text-xs">{qrLabels[q.source_type]}</p><p className="mt-2 text-xs">{q.source_type === 'client' ? 'Scannez, puis saisissez votre PIN privé.' : q.source_type === 'equipment' ? 'Connexion de l’équipe obligatoire.' : 'Scannez pour ouvrir la page.'}</p><p className="mt-4 break-all text-[8px]">{qrUrl(q.token, studio.app_origin)}</p></section>)}</div></BusinessPrint>;
}
