import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export type Currency = 'USD' | 'CDF';
export type EquipmentState = 'bon_etat' | 'endommage' | 'en_panne' | 'hors_usage' | 'declasse';
export type Category = { id: string; nom: string };
export type Supplier = { id: string; nom: string; telephone: string | null; email: string | null; adresse: string | null; notes: string | null };
export type TeamContact = { id: string; nom_complet: string; role: string };
export type Equipment = {
  id: string; nom: string; categorie_id: string; marque: string | null; modele: string | null; numero_serie: string | null; specifications: string | null;
  prix_acquisition: number; devise: Currency; date_acquisition: string | null; fournisseur_id: string | null; provenance: 'neuf' | 'seconde_main';
  etat: EquipmentState; duree_amortissement_annees: number; localisation: string | null; affecte_a: string | null; affecte_membre_id: string | null; photos: string[]; facture_url: string | null;
  observation: string | null; created_at: string; updated_at: string; categorie: Category; fournisseur: Supplier | null;
};
export type EquipmentEvent = { id: string; equipment_id: string; date: string; type: string; description: string; cout: number; devise: Currency; auteur: string | null; finance_pending: boolean; transaction_id: string | null };
export const stateLabels: Record<EquipmentState, string> = { bon_etat: 'Bon état', endommage: 'Endommagé', en_panne: 'En panne', hors_usage: 'Hors d’usage', declasse: 'Déclassé' };
export const stateStyles: Record<EquipmentState, string> = { bon_etat: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300', endommage: 'border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300', en_panne: 'border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300', hors_usage: 'border-slate-500/30 bg-slate-500/10 text-slate-600 dark:text-slate-300', declasse: 'border-slate-500/30 bg-slate-500/10 text-slate-600 dark:text-slate-300' };

export function currentValue(equipment: Equipment, at = new Date()): number | null {
  if (Number(equipment.prix_acquisition) === 0) return 0;
  if (!equipment.date_acquisition) return null;
  const years = Math.max(0, (at.getTime() - new Date(equipment.date_acquisition + 'T00:00:00').getTime()) / (365.25 * 86400000));
  return Number(equipment.prix_acquisition) * Math.max(0, 1 - years / Number(equipment.duree_amortissement_annees));
}
export function money(value: number, currency: Currency) { return new Intl.NumberFormat('fr-FR', { style: 'currency', currency, maximumFractionDigits: currency === 'CDF' ? 0 : 2 }).format(value); }
export function dateLabel(value: string | null) { return value ? new Date(value.includes('T') ? value : value + 'T12:00:00').toLocaleDateString('fr-FR') : 'À compléter'; }

export function useEquipmentData() {
  return useQuery({ queryKey: ['hope-equipment'], queryFn: async () => {
    const [equipment, categories, suppliers, team] = await Promise.all([
      supabase.from('equipment').select('*,categorie:equipment_categories(*),fournisseur:suppliers(*)').order('nom'),
      supabase.from('equipment_categories').select('*').order('nom'),
      supabase.from('suppliers').select('*').order('nom'),
      supabase.rpc('hope_equipment_directory'),
    ]);
    for (const result of [equipment, categories, suppliers, team]) if (result.error) throw result.error;
    return { equipment: equipment.data as Equipment[], categories: categories.data as Category[], suppliers: suppliers.data as Supplier[], team: team.data as TeamContact[] };
  }, staleTime: 30_000 });
}
export function useEquipmentHistory(id: string, enabled = true) {
  return useQuery({ queryKey: ['hope-equipment-history', id], enabled, queryFn: async () => { const { data, error } = await supabase.from('equipment_history').select('*').eq('equipment_id', id).order('date', { ascending: false }); if (error) throw error; return data as EquipmentEvent[]; } });
}
export function usePrivateFile(path: string | null | undefined) {
  return useQuery({ queryKey: ['hope-equipment-file', path], enabled: !!path, queryFn: async () => { const { data, error } = await supabase.storage.from('equipment-photos').createSignedUrl(path!, 3600); if (error) throw error; return data.signedUrl; }, staleTime: 30 * 60_000, refetchInterval: 30 * 60_000 });
}

export function exportInventory(equipment: Equipment[]) {
  const escape = (value: unknown) => { let text = String(value ?? ''); if (/^[=+\-@\t\r\n]/.test(text)) text = "'" + text; return '"' + text.replace(/"/g, '""') + '"'; };
  const rows: unknown[][] = [['Nom', 'Catégorie', 'Marque', 'Modèle', 'Numéro de série', 'État', 'Provenance', 'Prix acquisition', 'Devise', 'Date acquisition', 'Amortissement (années)', 'Valeur actuelle', 'Localisation', 'Fournisseur', 'Observation']];
  equipment.forEach(e => rows.push([e.nom, e.categorie.nom, e.marque, e.modele, e.numero_serie, stateLabels[e.etat], e.provenance === 'neuf' ? 'Neuf' : 'Seconde main', e.prix_acquisition, e.devise, dateLabel(e.date_acquisition), e.duree_amortissement_annees, currentValue(e)?.toFixed(2) ?? 'Date à compléter', e.localisation, e.fournisseur?.nom, e.observation]));
  const url = URL.createObjectURL(new Blob(['\ufeff' + rows.map(row => row.map(escape).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a'); link.href = url; link.download = 'HOPE-CONCEPT-inventaire-' + new Date().toISOString().slice(0, 10) + '.csv'; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function compressPhoto(file: File) {
  if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024) throw new Error('Choisissez une photo JPG, PNG ou WebP de moins de 20 Mo.');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error('Cette photo ne peut pas être lue.')); image.src = url; });
    const ratio = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas'); canvas.width = Math.round(image.naturalWidth * ratio); canvas.height = Math.round(image.naturalHeight * ratio);
    const context = canvas.getContext('2d')!; context.fillStyle = '#ffffff'; context.fillRect(0, 0, canvas.width, canvas.height); context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Impossible de compresser cette photo.')), 'image/jpeg', .85));
  } finally { URL.revokeObjectURL(url); }
}
