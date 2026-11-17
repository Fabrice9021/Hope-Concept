import { useCallback, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, MessageCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import type { StudioClient } from '@/lib/bookings';
import BusinessPrint from './BusinessPrint';
export default function ClientCredentials({ client, pin, onClose }: { client: Pick<StudioClient, 'nom_complet' | 'code_client' | 'telephone'>; pin?: string; onClose: () => void }) {
  const [printing, setPrinting] = useState(false);
  const [visible, setVisible] = useState(false);
  const closePrint = useCallback(() => setPrinting(false), []);
  const login = new URL('/client/login', window.location.origin); login.searchParams.set('identifier', client.code_client);
  const message = `Bonjour ${client.nom_complet}, votre accès HOPE CONCEPT : identifiant ${client.code_client}${pin ? ', PIN ' + pin : ''}. Connexion : ${login.href}. Gardez votre PIN confidentiel et modifiez-le après votre première connexion.`;
  const card = <div className="rounded-2xl border p-6"><h2 className="text-xl font-bold">HOPE CONCEPT</h2><p className="mt-2 text-sm">Carte client · {client.nom_complet}</p><p className="my-4 font-mono text-xl">{client.code_client}</p><div className="w-fit rounded-xl bg-white p-3"><QRCodeSVG value={login.href} size={160} /></div><p className="mt-4 text-xs">Scannez le QR, puis saisissez votre PIN personnel.</p><p className="mt-2 break-all text-xs">{login.href}</p></div>;
  return <><Dialog open onOpenChange={open => { if (!open) onClose(); }}><DialogContent className="max-w-md rounded-3xl p-6"><DialogHeader><DialogTitle>{pin ? 'Accès client — à transmettre maintenant' : 'Carte client'}</DialogTitle><DialogDescription>Le QR préremplit l’identifiant, jamais le PIN.</DialogDescription></DialogHeader>{pin && <div className="rounded-2xl border border-primary/30 bg-primary/5 p-5"><p className="text-sm">PIN affiché une seule fois :</p><div className="mt-3 flex items-center justify-between"><strong className="font-mono text-2xl tracking-[.3em]">{visible ? pin : '••••••'}</strong><Button variant="ghost" size="icon" className="rounded-xl text-primary" aria-label={visible ? 'Masquer le PIN' : 'Afficher le PIN'} onClick={() => setVisible(v => !v)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</Button></div><p className="mt-3 text-xs text-muted-foreground">Après fermeture, ce PIN ne peut plus être consulté. L’administrateur pourra le réinitialiser.</p></div>}{card}<div className="flex flex-wrap gap-3"><Button asChild className="studio-button"><a href={'https://wa.me/' + client.telephone.replace(/\D/g, '') + '?text=' + encodeURIComponent(message)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} /> WhatsApp</a></Button><Button variant="outline" className="studio-button bg-transparent" onClick={() => setPrinting(true)}><Printer size={16} /> Imprimer la carte</Button></div></DialogContent></Dialog>{printing && <BusinessPrint onClose={closePrint}>{card}</BusinessPrint>}</>;
}
