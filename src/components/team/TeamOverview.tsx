import { Link } from 'react-router-dom';
import { ArrowUpRight, UsersRound } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTeamData } from '@/lib/team';

export default function TeamOverview() {
  const query = useTeamData();
  return <section className="my-7 flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-primary/25 bg-card p-6"><div><h2 className="flex items-center gap-3 text-lg font-semibold"><UsersRound size={22} className="text-primary" /> Capital humain & paie</h2><p className="mt-3 text-xs leading-6 text-muted-foreground">{query.isPending ? 'Chargement de l’équipe…' : query.isError ? 'Les indicateurs de l’équipe ne sont pas disponibles.' : `${query.data?.members.filter(m => m.actif).length} membres actifs · ${query.data?.remunerations.filter(r => r.statut === 'a_payer').length} rémunérations à payer.`} Fiches membres, participations, avances, paie et simulation des parts associés.</p></div><Button asChild className="studio-button"><Link to="/admin/equipe">Gérer l’équipe <ArrowUpRight size={15} /></Link></Button></section>;
}
