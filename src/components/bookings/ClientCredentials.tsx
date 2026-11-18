import { useCallback, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, MessageCircle, Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/components/SessionContext';
import { useStudioSettings, studioDefaults } from '@/lib/admin-settings';
import { qrUrl } from '@/lib/qr';
import type { StudioClient } from '@/lib/bookings';
import BusinessPrint from './BusinessPrint';
export default function ClientCredentials({ client, pin, onClose }: { client: Pick<StudioClient, 'id' | 'nom_complet' | 'code_client' | 'telephone'>; pin?: string; onClose: () => void }) {
  const [printing,setPrinting]=useState(false),[visible,setVisible]=useState(false);
  const {session}=useSession(),studio=useStudioSettings().data||studioDefaults;
  const query=useQuery({queryKey:['hope-client-qr',session?.user.id,client.id],queryFn:async()=>{const result=await supabase.rpc('hope_client_qr',{p_client:client.id});if(result.error)throw result.error;return result.data as string|null;},staleTime:0});
  const closePrint=useCallback(()=>setPrinting(false),[]);
  const login=query.data?qrUrl(query.data,studio.app_origin):null;
  const message=`Bonjour ${client.nom_complet}, votre accès ${studio.nom} : identifiant ${client.code_client}${pin?', PIN '+pin:''}. Connexion : ${login||''}. Gardez votre PIN confidentiel et modifiez-le après votre première connexion.`;
  const card=<div className="min-w-0 rounded-2xl border p-4 sm:p-6"><h2 className="text-xl font-bold">{studio.nom}</h2><p className="mt-2 text-sm">Carte client · {client.nom_complet}</p><p className="my-4 font-mono text-xl">{client.code_client}</p>{login?<><div className="w-fit max-w-full rounded-xl bg-white p-3 [&_svg]:h-auto [&_svg]:max-w-full"><QRCodeSVG value={login} size={160} level="H" marginSize={2}/></div><p className="mt-4 text-xs">Scannez le QR, puis saisissez votre PIN personnel.</p><p className="mt-2 break-all text-xs">{login}</p></>:<p role={query.isError?'alert':'status'} className="text-sm text-muted-foreground">{query.isPending?'Préparation du QR suivi…':query.isError?'QR indisponible. Réessayez.':'QR désactivé. L’administrateur peut le réactiver dans le centre QR.'}</p>}</div>;
  return <><Dialog open onOpenChange={open=>{if(!open)onClose();}}><DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto overscroll-contain rounded-3xl p-4 sm:p-6"><DialogHeader className="pr-6"><DialogTitle>{pin?'Accès client — à transmettre maintenant':'Carte client'}</DialogTitle><DialogDescription>Le QR suivi préremplit l’identifiant, jamais le PIN.</DialogDescription></DialogHeader>{pin&&<div className="rounded-2xl border border-primary/30 bg-primary/5 p-5"><p className="text-sm">PIN affiché une seule fois :</p><div className="mt-3 flex items-center justify-between"><strong className="font-mono text-2xl tracking-[.3em]">{visible?pin:'••••••'}</strong><Button variant="ghost" size="icon" className="rounded-xl text-primary" aria-label={visible?'Masquer le PIN':'Afficher le PIN'} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={18}/>:<Eye size={18}/>}</Button></div><p className="mt-3 text-xs text-muted-foreground">Après fermeture, ce PIN ne peut plus être consulté. L’administrateur pourra le réinitialiser.</p></div>}{card}<div className="flex flex-wrap gap-3">{login&&<Button asChild className="studio-button"><a href={'https://wa.me/'+client.telephone.replace(/\D/g,'')+'?text='+encodeURIComponent(message)} target="_blank" rel="noopener noreferrer"><MessageCircle size={16}/>WhatsApp</a></Button>}<Button disabled={!login} variant="outline" className="studio-button bg-transparent" onClick={()=>setPrinting(true)}><Printer size={16}/>Imprimer la carte</Button>{query.isError&&<Button className="studio-button" onClick={()=>void query.refetch()}>Réessayer</Button>}</div></DialogContent></Dialog>{printing&&<BusinessPrint onClose={closePrint}>{card}</BusinessPrint>}</>;
}
