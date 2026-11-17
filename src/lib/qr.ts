import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSession } from '@/components/SessionContext';
import { readAll } from '@/lib/admin-settings';
export type QrKind = 'studio' | 'reservation' | 'client' | 'equipment' | 'event';
export type StudioQr = { id: string; token: string; titre: string; source_type: QrKind; source_id: string; actif: boolean; created_at: string };
export type QrScan = { id: string; qr_id: string; created_at: string };
export type QrTarget = { id: string; label: string; available?: boolean };
export type QrDirectory = { clients: QrTarget[]; equipment: QrTarget[]; events: QrTarget[] };
export const qrLabels: Record<QrKind, string> = { studio: 'Site du studio', reservation: 'Réservation publique', client: 'Carte client', equipment: 'Matériel', event: 'Événement' };
export function useQrData() {
  const { session, profile } = useSession();
  return useQuery({ queryKey: ['hope-qr', session?.user.id], enabled: profile?.role === 'admin' && profile.actif, queryFn: async () => {
    const [codes, scans, directory] = await Promise.all([readAll<StudioQr>('hope_qr_codes'), readAll<QrScan>('hope_qr_scans'), supabase.rpc('hope_qr_directory')]);
    if (directory.error) throw directory.error;
    return { codes, scans, directory: directory.data as QrDirectory };
  }, staleTime: 10000, refetchInterval: 30000 });
}
export function qrUrl(token: string, origin?: string | null) { return new URL('/q/' + token, origin || window.location.origin).href; }
export function qrAvailable(qr: StudioQr, directory: QrDirectory) {
  if (!qr.actif) return false;
  if (qr.source_type === 'client') return directory.clients.some(c => c.id === qr.source_id);
  if (qr.source_type === 'equipment') return directory.equipment.some(c => c.id === qr.source_id);
  if (qr.source_type === 'event') return !!directory.events.find(c => c.id === qr.source_id)?.available;
  return true;
}
