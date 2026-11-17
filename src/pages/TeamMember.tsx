import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Phone, Mail, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { contractLabels, deducted, useTeamData } from '@/lib/team';
import { dateLabel, money } from '@/lib/equipment';
import TeamPhoto from '@/components/team/TeamPhoto';
import MemberForm from '@/components/team/MemberForm';
import PayrollPanel from '@/components/team/PayrollPanel';
import PayrollTable from '@/components/team/PayrollTable';
import AssignmentsPanel from '@/components/team/AssignmentsPanel';

export default function TeamMember() {
  const { id } = useParams();
  const query = useTeamData();
  const [edit, setEdit] = useState(false);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  if (query.isPending) return <p role="status">Chargement de la fiche…</p>;
  if (query.isError || !query.data) return <div><p role="alert" className="mb-4 text-destructive">Impossible de charger la fiche.</p><Button className="studio-button" onClick={() => void query.refetch()}>Réessayer</Button></div>;
  const data = query.data;
  const member = data.members.find(m => m.id === id);
  if (!member) return <div><h1 className="text-2xl font-semibold">Membre introuvable</h1><Link to="/admin/equipe" className="mt-4 inline-block text-primary">Retour à l’équipe</Link></div>;
  const history = data.remunerations.filter(r => r.membre_id === id).reverse();
  const paid = history.filter(r => r.statut === 'paye' && r.date_paiement?.startsWith(month));
  const received = (currency: 'USD' | 'CDF') => paid.filter(r => r.devise === currency).reduce((s, r) => s + Number(r.montant) - deducted(r, data.deductions), 0);
  const advances = (currency: 'USD' | 'CDF') => history.filter(r => r.statut === 'paye' && r.type === 'avance' && r.devise === currency).reduce((s, r) => s + Number(r.montant) - data.deductions.filter(d => d.avance_id === r.id).reduce((sum, d) => sum + Number(d.montant), 0), 0);
  return <div className="reveal space-y-7"><Link to="/admin/equipe" className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary"><ArrowLeft size={15} /> Retour à l’équipe</Link><div className="flex flex-wrap justify-between gap-6 rounded-3xl border bg-card p-6 sm:p-8"><div className="flex flex-wrap gap-6"><TeamPhoto path={member.photo_url} name={member.nom_complet} large /><div><p className="eyebrow mb-3 text-primary">{contractLabels[member.type_contrat]} · {member.actif ? 'Actif' : 'Inactif'}</p><h1 className="text-2xl font-semibold">{member.nom_complet}</h1><p className="mt-2 text-sm text-muted-foreground">{member.fonction}</p><div className="mt-4 flex flex-wrap gap-4 text-xs"><span className="flex items-center gap-2"><Phone size={14} />{member.telephone || 'À compléter'}</span><span className="flex items-center gap-2"><Mail size={14} />{member.email || 'À compléter'}</span><span className="flex items-center gap-2"><CalendarDays size={14} />Entrée : {dateLabel(member.date_entree)}</span></div></div></div><Button variant="outline" className="studio-button bg-transparent" onClick={() => setEdit(true)}><Pencil size={15} /> Modifier la fiche</Button></div>
    <div className="grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border bg-card p-5"><p className="text-xs text-muted-foreground">Rémunération de référence</p><p className="mt-3 font-semibold">{money(Number(member.salaire_base), member.devise)} / mois</p><p className="mt-2 text-xs">Taux journalier : {money(Number(member.taux_journalier), member.devise)}</p></div><div className="rounded-2xl border bg-card p-5"><p className="text-xs text-muted-foreground">Total net reçu · {month.slice(5)}/{month.slice(0, 4)}</p><p className="mt-3 font-semibold">{money(received('USD'), 'USD')}</p><p className="mt-2 text-sm">{money(received('CDF'), 'CDF')}</p></div><div className="rounded-2xl border bg-card p-5"><p className="text-xs text-muted-foreground">Avances restant à déduire</p><p className="mt-3 font-semibold">{money(advances('USD'), 'USD')}</p><p className="mt-2 text-sm">{money(advances('CDF'), 'CDF')}</p></div></div>
    <div className="rounded-2xl border bg-card p-5 text-sm"><p>Part d’associé : {member.part_associe_pourcent} % · {member.profile_id ? 'Compte équipe lié' : 'Sans compte de connexion'}</p>{member.notes && <p className="mt-3 whitespace-pre-wrap text-muted-foreground">{member.notes}</p>}</div><label className="flex items-center gap-3 text-sm">Période<Input aria-label="Mois sélectionné" type="month" className="h-11 w-44 rounded-xl" value={month} onChange={e => { if (e.target.value) setMonth(e.target.value); }} /></label>
    <Tabs defaultValue="paie" className="space-y-6"><TabsList className="h-auto gap-2 rounded-2xl bg-muted/50 p-2"><TabsTrigger className="rounded-xl px-4 py-3" value="paie">Paie</TabsTrigger><TabsTrigger className="rounded-xl px-4 py-3" value="historique">Historique</TabsTrigger><TabsTrigger className="rounded-xl px-4 py-3" value="prestations">Prestations</TabsTrigger></TabsList><TabsContent value="paie"><PayrollPanel data={data} month={month} memberId={member.id} /></TabsContent><TabsContent value="historique"><PayrollTable data={data} rows={history} /></TabsContent><TabsContent value="prestations"><AssignmentsPanel data={data} member={member} /></TabsContent></Tabs>{edit && <MemberForm member={member} data={data} onClose={() => setEdit(false)} />}
  </div>;
}
