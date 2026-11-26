import { Link } from 'react-router-dom';
import { ArrowUpRight, ContactRound } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { money } from '@/lib/equipment';
import type { StudioClient } from '@/lib/bookings';

export default function ClientList({ clients, due }: { clients: StudioClient[]; due: (id: string, currency: 'USD' | 'CDF') => number }) {
  return <div className="overflow-hidden rounded-2xl border bg-card">
    <Table className="min-w-[640px] text-sm">
      <TableHeader className="bg-muted/40"><TableRow><TableHead className="px-5">Client</TableHead><TableHead>Téléphone</TableHead><TableHead>Compte</TableHead><TableHead className="text-right">Solde dû</TableHead><TableHead className="w-16"><span className="sr-only">Fiche</span></TableHead></TableRow></TableHeader>
      <TableBody>{clients.map(c => <TableRow key={c.id} className="hover:bg-primary/5">
        <TableCell className="px-5 py-4"><Link to={'/admin/clients/' + c.id} className="flex items-center gap-3 font-semibold hover:text-primary"><ContactRound size={21} className="shrink-0 text-primary" /><span>{c.nom_complet}<span className="mt-1 block text-xs font-normal text-muted-foreground">{c.code_client}</span></span></Link></TableCell>
        <TableCell className="whitespace-nowrap">{c.telephone}</TableCell>
        <TableCell><span className={'rounded-full px-3 py-1 text-xs ' + (c.actif ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'bg-muted text-muted-foreground')}>{c.actif ? 'Actif' : 'Inactif'}</span></TableCell>
        <TableCell className="text-right tabular-nums"><span className="block whitespace-nowrap">{money(due(c.id, 'USD'), 'USD')}</span><span className="mt-1 block whitespace-nowrap text-xs text-muted-foreground">{money(due(c.id, 'CDF'), 'CDF')}</span></TableCell>
        <TableCell><Link to={'/admin/clients/' + c.id} aria-label={'Ouvrir la fiche de ' + c.nom_complet} className="inline-flex rounded-xl p-2 text-primary hover:bg-primary/10"><ArrowUpRight size={18} /></Link></TableCell>
      </TableRow>)}</TableBody>
    </Table>
  </div>;
}
