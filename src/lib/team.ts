import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Currency } from '@/lib/equipment';
import type { Profile } from '@/components/SessionContext';

export type Contract = 'associe' | 'salarie' | 'freelance' | 'stagiaire';
export type PayType = 'salaire' | 'prime' | 'indemnite' | 'avance' | 'cachet_prestation';
export type Member = { id: string; profile_id: string | null; nom_complet: string; telephone: string | null; email: string | null; fonction: string; type_contrat: Contract; date_entree: string; salaire_base: number; devise: Currency; taux_journalier: number; part_associe_pourcent: number; photo_url: string | null; actif: boolean; notes: string | null };
export type Remuneration = { id: string; membre_id: string; periode: string; type: PayType; montant: number; devise: Currency; motif: string; statut: 'a_payer' | 'paye'; date_paiement: string | null; transaction_id: string | null };
export type Deduction = { id: string; avance_id: string; salaire_id: string; montant: number };
export type Assignment = { id: string; membre_id: string; prestation: string; date: string; role: string; heures: number; cachet: number; devise: Currency; remuneration_id: string | null; booking_id: string | null; event_id: string | null };
export type TeamData = { members: Member[]; remunerations: Remuneration[]; deductions: Deduction[]; assignments: Assignment[]; profiles: Profile[] };
export const contractLabels: Record<Contract, string> = { associe: 'Associé', salarie: 'Salarié', freelance: 'Freelance', stagiaire: 'Stagiaire' };
export const payLabels: Record<PayType, string> = { salaire: 'Salaire', prime: 'Prime', indemnite: 'Indemnité', avance: 'Avance', cachet_prestation: 'Cachet de prestation' };

export function useTeamData() {
  return useQuery({ queryKey: ['hope-team'], queryFn: async (): Promise<TeamData> => {
    const load = async (table: string, order: string) => {
      const rows: unknown[] = [];
      for (let offset = 0; ; offset += 1000) {
        const result = await supabase.from(table).select('*').order(order).order('id').range(offset, offset + 999);
        if (result.error) throw result.error;
        rows.push(...result.data);
        if (result.data.length < 1000) return rows;
      }
    };
    const [members, remunerations, deductions, assignments, profiles] = await Promise.all([load('team_members', 'nom_complet'), load('remunerations', 'periode'), load('hope_advance_deductions', 'id'), load('assignments', 'date'), load('profiles', 'nom_complet')]);
    return { members: members as Member[], remunerations: remunerations as Remuneration[], deductions: deductions as Deduction[], assignments: assignments as Assignment[], profiles: profiles as Profile[] };
  }, staleTime: 30_000 });
}
export function useRefreshTeam() {
  const client = useQueryClient();
  return async () => { await Promise.all([client.invalidateQueries({ queryKey: ['hope-team'] }), client.invalidateQueries({ queryKey: ['hope-finance'] }), client.invalidateQueries({ queryKey: ['hope-equipment'] })]); };
}
export function deducted(pay: Remuneration, deductions: Deduction[]) { return deductions.filter(d => d.salaire_id === pay.id).reduce((sum, d) => sum + Number(d.montant), 0); }
export function teamError(error: unknown) { return typeof error === 'object' && error && 'message' in error ? String(error.message) : 'Impossible d’enregistrer. Réessayez.'; }
