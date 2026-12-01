import { useEffect, useState } from 'react';
import { RefreshCw, WifiOff, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { usePwa } from './PwaProvider';

export default function PwaStatusNotice() {
  const pwa = usePwa();
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => setDismissed(false), [pwa.updateAvailable]);
  if (pwa.dialogOpen || (pwa.online && (!pwa.updateAvailable || dismissed))) return null;
  return <aside role="status" aria-live="polite" className="fixed bottom-24 left-4 right-4 z-50 rounded-2xl border border-primary/30 bg-card p-4 text-card-foreground shadow-lg sm:bottom-4 sm:left-auto sm:w-[390px]">
    <div className="flex items-start gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">{pwa.online ? <RefreshCw size={18} /> : <WifiOff size={18} />}</span><div className="min-w-0 flex-1"><p className="text-sm font-semibold">{pwa.online ? 'Une nouvelle version est prête' : 'Connexion interrompue'}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{pwa.online ? 'Enregistrez vos modifications avant de recharger l’application.' : 'Les opérations et les fichiers privés nécessitent Internet. L’installation n’active pas d’envoi différé.'}</p>{pwa.online && <Button className="mt-3 h-9 rounded-xl px-3 text-xs" disabled={pwa.updating} onClick={pwa.applyUpdate}>{pwa.updating ? 'Rechargement…' : 'Recharger maintenant'}</Button>}</div>{pwa.online && <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0 rounded-lg" aria-label="Me rappeler plus tard" disabled={pwa.updating} onClick={() => setDismissed(true)}><X size={15} /></Button>}</div>
  </aside>;
}
