import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Plus, Search, UsersRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { contractLabels, useTeamData } from '@/lib/team';
import { financeSelect, useFinanceData } from '@/lib/finance';
import { money } from '@/lib/equipment';
import TeamPhoto from '@/components/team/TeamPhoto';
import MemberForm from '@/components/team/MemberForm';
import PayrollPanel from '@/components/team/PayrollPanel';
import TeamReports from '@/components/team/TeamReports';

export default function Team() {
  const query = useTeamData();
  const finance = useFinanceData();
  const [add, setAdd] = useState(false);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('tous');
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  if (query.isPending) return <p role="status" className="rounded-2xl border bg-card p-8">Chargement du personnel et de la paie…</p>;
  if (query.isError || !query.data) return <div className="rounded-2xl border bg-card p-8"><p role="alert" className="mb-5 text-destructive">Impossible de charger le capital humain.</p><Button className="studio-button" onClick={() => void query.refetch()}>Réessayer</Button></div>;
  const data = query.data;
  const members = data.members.filter(m => (status === 'tous' || m.actif === (status === 'actif')) && [m.nom_complet, m.fonction, m.email, m.telephone].join(' ').toLocaleLowerCase('fr').includes(search.toLocaleLowerCase('fr')));
  return <div className="reveal space-y-7"><header className="flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow mb-3 text-primary">HOPE CONCEPT / Équipe & paie</p><h1 className="text-3xl font-semibold tracking-tight">Capital humain</h1><p className="mt-3 text-sm text-muted-foreground">Vos talents, leurs contributions et une rémunération suivie en toute clarté.</p></div><Button className="studio-button" onClick={() => setAdd(true)}><Plus size={17} /> Ajouter un membre</Button></header>
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-5"><p className="flex items-center gap-3 text-sm"><UsersRound className="text-primary" size={24} /><strong>{data.members.filter(m => m.actif).length}</strong> membres actifs · {data.members.filter(m => m.actif && m.type_contrat === 'salarie').length} salariés</p><label className="flex items-center gap-3 text-sm">Période<Input aria-label="Mois de la paie et des rapports" type="month" className="h-11 w-44 rounded-xl" value={month} onChange={e => { if (e.target.value) setMonth(e.target.value); }} /></label></div>
    <Tabs defaultValue="equipe" className="space-y-6"><TabsList className="h-auto w-full justify-start gap-2 overflow-x-auto rounded-2xl bg-muted/50 p-2"><TabsTrigger value="equipe" className="rounded-xl px-5 py-3">L’équipe</TabsTrigger><TabsTrigger value="paie" className="rounded-xl px-5 py-3">Paie du mois</TabsTrigger><TabsTrigger value="cout" className="rounded-xl px-5 py-3">Coûts & associés</TabsTrigger></TabsList><TabsContent value="equipe" className="space-y-5"><div className="flex flex-wrap gap-3"><div className="relative flex-1"><Search className="absolute left-3 top-3 text-muted-foreground" size={18} /><Input aria-label="Rechercher un membre" placeholder="Nom, fonction, téléphone…" className="h-11 min-w-48 rounded-xl pl-10" value={search} onChange={e => setSearch(e.target.value)} /></div><select aria-label="Filtrer les membres par statut" className={financeSelect + ' max-w-[200px]'} value={status} onChange={e => setStatus(e.target.value)}><option value="tous">Tous les membres</option><option value="actif">Actifs</option><option value="inactif">Inactifs</option></select></div><div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{members.map(m => <Link to={'/admin/equipe/' + m.id} key={m.id} className="rounded-3xl border bg-card p-6 transition-colors hover:border-primary/50"><div className="mb-5 flex items-start justify-between gap-3"><TeamPhoto path={m.photo_url} name={m.nom_complet} /><span className={'rounded-full border px-3 py-1 text-[10px] ' + (m.actif ? 'border-emerald-500/30 text-emerald-700 dark:text-emerald-300' : 'text-muted-foreground')}>{m.actif ? 'Actif' : 'Inactif'}</span></div><h2 className="font-semibold">{m.nom_complet}</h2><p className="mt-2 text-sm text-muted-foreground">{m.fonction}</p><div className="my-5 flex flex-wrap gap-2"><span className="rounded-full bg-primary/10 px-3 py-1 text-xs text-primary">{contractLabels[m.type_contrat]}</span>{m.type_contrat === 'associe' && <span className="rounded-full border px-3 py-1 text-xs">{m.part_associe_pourcent} %</span>}</div><p className="text-xs text-muted-foreground">{m.telephone || 'Téléphone à compléter'}</p>{m.type_contrat === 'salarie' && <p className="mt-2 text-sm">Base mensuelle : {money(Number(m.salaire_base), m.devise)}</p>}<div className="mt-5 flex items-center justify-between border-t pt-4 text-xs text-primary">Fiche, rémunérations & prestations<ArrowUpRight size={16} /></div></Link>)}</div>{!members.length && <p className="rounded-2xl border p-8 text-center text-sm text-muted-foreground">Aucun membre correspondant.</p>}</TabsContent><TabsContent value="paie"><PayrollPanel data={data} month={month} /></TabsContent><TabsContent value="cout">{finance.isPending ? <p role="status">Chargement des indicateurs financiers…</p> : finance.isError || !finance.data ? <div><p role="alert" className="mb-4 text-destructive">Les finances ne sont pas disponibles.</p><Button className="studio-button" onClick={() => void finance.refetch()}>Réessayer</Button></div> : <TeamReports data={data} finance={finance.data} month={month} />}</TabsContent></Tabs>
    {add && <MemberForm data={data} onClose={() => setAdd(false)} />}
  </div>;
}
