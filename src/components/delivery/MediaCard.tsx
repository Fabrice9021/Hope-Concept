import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Trash2, ImageOff } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/components/SessionContext';
import { businessError } from '@/lib/bookings';
import { saveBlob, useRefreshDelivery, type Album, type AlbumMedia } from '@/lib/delivery';
export default function MediaCard({ media, album, editable = false }: { media: AlbumMedia; album: Album; editable?: boolean }) {
  const { session, profile } = useSession(), refresh = useRefreshDelivery();
  const [busy, setBusy] = useState(false);
  const expired = new Date(album.expire_at).getTime() <= Date.now();
  const staff = !!profile && ['admin','gestionnaire','photographe'].includes(profile.role);
  const query = useQuery({ queryKey: ['hope-media-url', session?.user.id, media.id, album.expire_at, album.statut], queryFn: async () => {
    const ttl = staff ? 60 : Math.min(60, Math.floor((new Date(album.expire_at).getTime() - Date.now()) / 1000));
    if (ttl < 1) return null;
    const result = await supabase.storage.from('hope-deliveries').createSignedUrl(media.path, ttl);
    if (result.error) throw result.error; return result.data.signedUrl;
  }, staleTime: 40000, refetchInterval: 45000, retry: false });
  async function download() {
    setBusy(true);
    try { const result = await supabase.storage.from('hope-deliveries').download(media.path); if (result.error) throw result.error; saveBlob(result.data, media.nom); const log = await supabase.rpc('hope_log_download', { p_media: media.id }); if (log.error) toast.warning('Fichier téléchargé, mais historique indisponible.'); else await refresh(); }
    catch (e) { toast.error(businessError(e)); } finally { setBusy(false); }
  }
  async function remove() {
    if (!window.confirm('Supprimer définitivement ce média du brouillon ?')) return;
    setBusy(true);
    try { const file = await supabase.storage.from('hope-deliveries').remove([media.path]); if (file.error) throw file.error; const row = await supabase.from('hope_album_media').delete().eq('id', media.id).select('id'); if (row.error) throw row.error; if (!row.data.length) throw new Error('Suppression refusée.'); await refresh(); toast.success('Média supprimé.'); }
    catch (e) { toast.error(businessError(e)); } finally { setBusy(false); }
  }
  return <article className="overflow-hidden rounded-2xl border bg-card"><div className="flex aspect-[4/3] items-center justify-center bg-muted/40">{query.data ? media.mime.startsWith('video/') ? <video src={query.data} controls preload="metadata" className="h-full w-full object-contain" /> : <a href={query.data} target="_blank" rel="noreferrer" className="h-full w-full"><img src={query.data} alt={media.nom} loading="lazy" className="h-full w-full object-contain" /></a> : <div className="p-4 text-center text-xs text-muted-foreground"><ImageOff className="mx-auto mb-3" size={26} />{query.isPending ? 'Chargement…' : expired ? 'Accès expiré' : 'Aperçu indisponible'}{query.isError && <button className="mt-3 block w-full text-primary" onClick={() => void query.refetch()}>Réessayer</button>}</div>}</div><div className="p-4"><p className="truncate text-sm font-medium" title={media.nom}>{media.nom}</p><p className="mt-2 text-xs text-muted-foreground">{(media.taille / 1048576).toFixed(1)} Mo · {media.mime.startsWith('video/') ? 'Vidéo' : 'Photo'}</p><div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" className="rounded-xl bg-transparent" size="sm" disabled={busy} onClick={() => void download()}><Download size={14} />Télécharger</Button>{editable && <Button variant="outline" className="rounded-xl bg-transparent text-destructive" size="sm" disabled={busy} onClick={() => void remove()} aria-label={'Supprimer ' + media.nom}><Trash2 size={14} /></Button>}</div></div></article>;
}
