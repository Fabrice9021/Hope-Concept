import { Link } from 'react-router-dom';
import { ArrowUpRight, Camera, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useSession } from '@/components/SessionContext';
import { modules } from '@/lib/modules';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { useEquipmentData, stateLabels } from '@/lib/equipment';
import EquipmentMetrics from '@/components/equipment/EquipmentMetrics';
import FinanceOverview from '@/components/finance/FinanceOverview';
import TeamOverview from '@/components/team/TeamOverview';
import BusinessOverview from '@/components/bookings/BusinessOverview';
import DeliveryOverview from '@/components/delivery/DeliveryOverview';

export default function AdminHome() {
  const { profile } = useSession();
  const query = useEquipmentData();
  const upcoming = modules.filter(m => m.step > 6 && profile && m.roles.includes(profile.role));
  const incidents = query.data?.equipment.filter(e => e.etat === 'en_panne' || e.etat === 'endommage') || [];
  return <div className="reveal"><div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div><p className="eyebrow mb-3 text-primary">HOPE CONCEPT / Gestion du studio</p><h1 className="text-3xl font-semibold tracking-tight">Tableau de bord</h1><p className="mt-4 text-sm text-muted-foreground">Votre patrimoine et les indicateurs autorisés de votre activité, issus des données réelles du studio.</p></div><Button asChild className="studio-button"><Link to="/admin/materiel"><Camera size={16} /> Ouvrir l’inventaire <ArrowUpRight size={15} /></Link></Button></div>
    {query.isPending ? <div className="grid gap-4 sm:grid-cols-4">{[1,2,3,4].map(i => <Skeleton key={i} className="h-36 rounded-2xl" />)}</div> : query.isError ? <div className="rounded-2xl border bg-card p-6"><p role="alert" className="mb-4 text-sm text-destructive">Impossible de charger les indicateurs du patrimoine.</p><Button className="studio-button" onClick={() => void query.refetch()}>Réessayer</Button></div> : query.data && <EquipmentMetrics items={query.data.equipment} />}
    {profile&&['admin','gestionnaire'].includes(profile.role)&&<FinanceOverview />}<div className="my-7 grid gap-5 lg:grid-cols-2"><section className="rounded-2xl border bg-card p-6"><h2 className="mb-5 flex items-center gap-3 text-lg font-semibold"><CheckCircle2 size={20} className="text-primary" /> Module opérationnel</h2><h3 className="mb-3 text-sm font-semibold">Matériel & patrimoine</h3><p className="text-xs leading-6 text-muted-foreground">Inventaire enregistré dans Supabase, photos privées, état et affectation, historique des réparations, amortissement, QR codes et exports.</p><Button asChild variant="outline" className="studio-button mt-6 bg-transparent"><Link to="/admin/materiel">Consulter les équipements <ArrowUpRight size={15} /></Link></Button></section><section className="rounded-2xl border bg-card p-6"><h2 className="mb-5 flex items-center gap-3 text-lg font-semibold"><AlertTriangle size={20} className="text-primary" /> Alertes matériel</h2>{incidents.length ? <ul className="space-y-3">{incidents.map(e => <li key={e.id}><Link to={'/admin/materiel/' + e.id} className="flex justify-between gap-4 rounded-xl border p-3 text-xs hover:border-primary"><span>{e.nom}</span><span className="text-destructive">{stateLabels[e.etat]}</span></Link></li>)}</ul> : <p className="text-xs leading-6 text-muted-foreground">{query.isPending ? 'Vérification des équipements…' : query.isError ? 'Les alertes ne peuvent pas être vérifiées actuellement.' : 'Aucun équipement signalé en panne ou endommagé.'}</p>}<p className="mt-5 text-xs leading-6 text-muted-foreground">Les prix, dates et fournisseurs du matériel initial sont à compléter dans les fiches.</p></section></div>
    {profile?.role === 'admin' && <TeamOverview />}
    {profile && ['admin','gestionnaire'].includes(profile.role) && <BusinessOverview />}
    <DeliveryOverview />
    <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-semibold">Suite du cahier des charges</h2><span className="text-[10px] text-muted-foreground">Étape 7</span></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{upcoming.map(({path,title,icon: Icon,step,description}) => <Link key={path} to={'/admin/' + path} className="rounded-2xl border bg-card p-5 hover:border-primary/50"><div className="mb-4 flex justify-between"><Icon size={22} className="text-primary" strokeWidth={1.5} /><span className="text-[9px] text-muted-foreground">ÉTAPE {step} · À DÉVELOPPER</span></div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-3 text-xs leading-6 text-muted-foreground">{description}</p></Link>)}</div></div>;
}

export function ModuleIntro({ path }: { path: string }) {
  const module = modules.find(m => m.path === path)!;
  const Icon = module.icon;
  return <div className="reveal"><p className="eyebrow mb-3 text-primary">Étape {module.step} / Développement à venir</p><h1 className="text-3xl font-semibold tracking-tight">{module.title}</h1><p className="mt-4 max-w-xl text-sm leading-7 text-muted-foreground">{module.description}</p><div className="mt-9 rounded-2xl border bg-card px-7 py-12 text-center"><span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary"><Icon size={30} strokeWidth={1.3} /></span><h2 className="text-xl font-semibold">Ce module sera livré à l’étape {module.step}.</h2><p className="mx-auto my-5 max-w-md text-sm leading-7 text-muted-foreground">Le développement progresse dans l’ordre du cahier des charges. Le matériel, les finances, le capital humain, les clients et les réservations sont opérationnels ; ce module n’est pas encore activé et ne contient aucune donnée simulée.</p><Button asChild variant="outline" className="studio-button bg-transparent"><Link to="/admin">Retour au tableau de bord <ArrowUpRight size={15} /></Link></Button></div></div>;
}
