import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Currency, Equipment, TeamContact } from '@/lib/equipment';
import { useSession } from '@/components/SessionContext';
import type { PaymentMode } from '@/lib/finance';
export type StudioClient = { id: string; profile_id: string; code_client: string; nom_complet: string; telephone: string; email: string | null; date_naissance: string | null; adresse: string | null; notes?: string | null; actif: boolean; consentement_biometrie: boolean; consentement_marketing: boolean; last_login: string | null };
export type Service = { id: string; nom: string; description: string; prix: number; devise: Currency; duree_minutes: number; nombre_photos: number; conservation_jours: number; actif: boolean };
export type BookingStatus = 'demande' | 'confirme' | 'realise' | 'livre' | 'annule';
export const coverageLabels = { photo: 'Photo', video: 'Vidéo', photo_video: 'Photo & vidéo' };
export const locationLabels = { studio: 'En studio', exterieur: 'À l’extérieur' };
export const prestationLabels = { seance: 'Séance', mariage: 'Mariage', dot: 'Dot', anniversaire: 'Anniversaire', podcast: 'Podcast', emission: 'Émission', autre: 'Autre événement' };
export type Booking = { id: string; client_id: string; service_id: string; service_nom: string; date_heure: string; duree_minutes: number; lieu: string; statut: BookingStatus; montant_total: number; devise: Currency; acompte: number; membres: string[]; materiel: string[]; notes: string; lieu_type: keyof typeof locationLabels | null; couverture: keyof typeof coverageLabels | null; type_prestation: keyof typeof prestationLabels | null };
export type BookingPayment = { id: string; booking_id: string; numero_recu: number; date: string; montant: number; devise: Currency; montant_usd: number; mode_paiement: PaymentMode; reference: string | null; transaction_id: string };
export type BookingRequest = { id: string; nom_complet: string; telephone: string; email: string | null; service_id: string; date_heure: string; lieu: string; notes: string; statut: 'nouvelle' | 'convertie' | 'refusee'; booking_id: string | null };
export type ClientLog = { id: string; client_id: string; type: string; date: string };
export type BusinessData = { clients: StudioClient[]; services: Service[]; bookings: Booking[]; payments: BookingPayment[]; requests: BookingRequest[]; logs: ClientLog[]; members: TeamContact[]; equipment: Equipment[] };
export const bookingLabels: Record<BookingStatus, string> = { demande: 'Demande', confirme: 'Confirmé', realise: 'Réalisé', livre: 'Livré', annule: 'Annulé' };
export const selectClass = 'h-11 w-full rounded-xl border border-input bg-background px-3 text-sm focus:ring-2 focus:ring-ring';
export async function invokeStudio<T>(name: string, body: Record<string, unknown>): Promise<T> {
  const result = await supabase.functions.invoke(name, { body });
  if (result.error) {
    let message = 'Opération indisponible. Réessayez.';
    if (result.error.context instanceof Response) { try { const json = await result.error.context.json(); if (typeof json.error === 'string') message = json.error; } catch { /* Réponse sans JSON */ } }
    throw new Error(message);
  }
  if (result.data?.error) throw new Error(result.data.error);
  return result.data as T;
}
async function allRows<T>(table: string, order: string) {
  const rows: T[] = [];
  for (let offset = 0; ; offset += 1000) { const result = await supabase.from(table).select('*').order(order).order('id').range(offset, offset + 999); if (result.error) throw result.error; rows.push(...result.data as T[]); if (result.data.length < 1000) return rows; }
}
export function useBusinessData(staff = true, enabled = true) {
  const { session } = useSession();
  return useQuery({ queryKey: ['hope-business', staff, session?.user.id || 'public'], enabled, queryFn: async (): Promise<BusinessData> => {
    const [clients, services, bookings, payments, requests, logs, directory, equipment] = await Promise.all([staff ? allRows<StudioClient>('hope_clients', 'nom_complet') : [], allRows<Service>('hope_services', 'nom'), allRows<Booking>('hope_bookings', 'date_heure'), allRows<BookingPayment>('hope_booking_payments', 'date'), staff ? allRows<BookingRequest>('hope_booking_requests', 'created_at') : [], allRows<ClientLog>('hope_client_logs', 'date'), staff ? supabase.rpc('hope_equipment_directory') : null, staff ? allRows<Equipment>('equipment', 'nom') : []]);
    if (directory?.error) throw directory.error;
    return { clients, services, bookings, payments, requests, logs, members: (directory?.data || []).filter((m: TeamContact) => m.role === 'membre'), equipment };
  }, staleTime: 15000, refetchInterval: staff ? 60000 : false });
}
export function useClientProfile(enabled: boolean) { const { session } = useSession(); return useQuery({ queryKey: ['hope-client-profile', session?.user.id], enabled, queryFn: async () => { const result = await supabase.rpc('hope_client_profile'); if (result.error) throw result.error; return result.data as StudioClient | null; }, staleTime: 0 }); }
export function useRefreshBusiness() { const client = useQueryClient(); return async () => { await Promise.all([client.invalidateQueries({ queryKey: ['hope-business'] }), client.invalidateQueries({ queryKey: ['hope-client-profile'] }), client.invalidateQueries({ queryKey: ['hope-finance'] }), client.invalidateQueries({ queryKey: ['hope-team'] })]); }; }
export function localDateInput(iso: string) { return new Date(new Date(iso).getTime() + 2 * 3600000).toISOString().slice(0, 16); }
export function localDate(iso: string) { return localDateInput(iso).slice(0, 10); }
export function bookingDate(iso: string) { return new Intl.DateTimeFormat('fr-FR', { timeZone: 'Africa/Lubumbashi', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(iso)); }
export function bookingTime(iso: string) { return localDateInput(iso).slice(11, 16); }
export function bookingEnd(booking: Pick<Booking, 'date_heure' | 'duree_minutes'>) { return new Date(new Date(booking.date_heure).getTime() + booking.duree_minutes * 60000).toISOString(); }
export function overlappingBookings(bookings: Booking[], start: string, end: string, excludeId?: string) {
  return bookings.filter(b => b.id !== excludeId && !['demande', 'annule'].includes(b.statut) && new Date(b.date_heure).getTime() < new Date(end).getTime() && new Date(bookingEnd(b)).getTime() > new Date(start).getTime());
}
export function startDate(input: string) { return new Date(input + ':00+02:00').toISOString(); }
export function businessError(error: unknown) {
  if (typeof error === 'object' && error && 'code' in error) {
    const code = String(error.code);
    if (code === '23505') return 'Ce téléphone ou cette référence est déjà utilisé.';
    if (['23514','22P02','22003'].includes(code)) return 'Vérifiez les informations, les montants et les coordonnées saisis.';
    if (code === '23503') return 'Un élément lié est introuvable ou encore utilisé par une autre fiche.';
    if (code === '42501') return 'Vous ne disposez pas des droits nécessaires.';
    if (code !== 'P0001') return 'Opération indisponible. Vérifiez votre connexion et réessayez.';
  }
  return typeof error === 'object' && error && 'message' in error ? String(error.message) : 'Opération impossible. Réessayez.';
}
