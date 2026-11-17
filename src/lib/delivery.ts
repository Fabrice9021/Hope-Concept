import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/components/SessionContext';

export type Album = { id: string; titre: string; booking_id: string | null; event_id: string | null; client_id: string | null; statut: 'brouillon' | 'publie' | 'archive'; expire_at: string; published_at: string | null; created_at: string; purge_pending: boolean };
export type AlbumMedia = { id: string; album_id: string; nom: string; path: string; mime: string; taille: number; created_at: string };
export type StudioEvent = { id: string; titre: string; date: string; lieu: string };
export type DeliveryLog = { id: string; album_id: string; media_id: string | null; action: string; date: string };
export type DeliveryBooking = { id: string; client_id: string; client_nom: string; service_nom: string; date_heure: string; statut: string; conservation_jours: number };
export type DeliveryDirectory = { bookings: DeliveryBooking[]; clients: { id: string; nom_complet: string }[] };
export const albumLabels = { brouillon: 'Brouillon', publie: 'Publié', archive: 'Archivé' };
export const mediaTypes = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4', 'video/webm'];
async function rows<T>(table: string) {
  const all: T[] = [];
  for (let offset = 0; ; offset += 1000) {
    const result = await supabase.from(table).select('*').order('id').range(offset, offset + 999);
    if (result.error) throw result.error;
    all.push(...result.data as T[]);
    if (result.data.length < 1000) return all;
  }
}
export function useDeliveryData(enabled = true) {
  const { session, profile } = useSession();
  const staff = !!profile && ['admin','gestionnaire','photographe'].includes(profile.role);
  return useQuery({ queryKey: ['hope-delivery', session?.user.id], enabled: enabled && !!session, queryFn: async () => {
    const [albums, media, events, logs, directory] = await Promise.all([rows<Album>('hope_albums'), rows<AlbumMedia>('hope_album_media'), rows<StudioEvent>('hope_events'), rows<DeliveryLog>('hope_delivery_logs'), staff ? supabase.rpc('hope_delivery_directory') : null]);
    if (directory?.error) throw directory.error;
    return { albums, media, events, logs, directory: (directory?.data || { bookings: [], clients: [] }) as DeliveryDirectory };
  }, staleTime: 10000, refetchInterval: 30000 });
}
export function useRefreshDelivery() {
  const query = useQueryClient();
  return async () => { await Promise.all([query.invalidateQueries({ queryKey: ['hope-delivery'] }), query.invalidateQueries({ queryKey: ['hope-business'] })]); };
}
export async function deliveryAction(album: string, action: string, expire?: string) {
  const result = await supabase.rpc('hope_delivery_action', { p_album: album, p_action: action, p_expire: expire || null });
  if (result.error) throw result.error;
  return result.data as string | null;
}
export function expiryDate(value: string) { return new Intl.DateTimeFormat('fr-FR', { dateStyle: 'medium', timeZone: 'Africa/Lubumbashi' }).format(new Date(value)); }
export function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url; link.download = name; link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
