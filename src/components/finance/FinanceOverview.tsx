import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { money } from '@/lib/equipment';
import { cashBalance, monthTotals, savingsBalance, useFinanceData } from '@/lib/finance';

export default function FinanceOverview() {
  const query=useFinanceData();const month=new Date().toISOString().slice(0,7);
  if(query.isPending)return <div className="my-6 grid gap-4 sm:grid-cols-3">{[1,2,3].map(i=><Skeleton key={i} className="h-32 rounded-2xl" />)}</div>;
  if(query.isError||!query.data)return <div className="my-6 rounded-2xl border bg-card p-5"><p role="alert" className="mb-3 text-sm text-destructive">Impossible de charger les indicateurs financiers.</p><Button variant="outline" className="studio-button" onClick={()=>void query.refetch()}>Réessayer</Button></div>;
  const data=query.data;const totals=monthTotals(data.transactions,month);const savings=savingsBalance(data.transactions,data.rates);
  const exceeded=data.budgets.filter(b=>b.mois===month+'-01').map(b=>({budget:b,actual:data.transactions.filter(t=>t.type==='sortie'&&t.categorie_id===b.categorie_id&&t.date.startsWith(month)).reduce((s,t)=>s+Number(t.montant_usd),0)})).filter(r=>r.actual>Number(r.budget.montant_prevu));
  return <section className="my-7"><div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">Finances du mois</h2><Link to="/admin/finances" className="inline-flex items-center gap-2 text-xs text-primary">Ouvrir les finances <ArrowUpRight size={14} /></Link></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{[['Entrées',totals.income],['Sorties',totals.expenses],['Bénéfice',totals.profit],['Caisse historique',cashBalance(data.transactions)],['Épargne au taux actuel',savings]].map(([label,value])=><div key={String(label)} className="rounded-2xl border bg-card p-5"><p className="text-[11px] text-muted-foreground">{label}</p><p className="mt-4 text-xl font-semibold tracking-tight">{Number.isFinite(Number(value))?money(Number(value),'USD'):'Taux manquant'}</p></div>)}</div>{exceeded.length>0&&<div className="mt-4 rounded-xl border border-destructive/30 bg-destructive/5 p-4"><h3 className="mb-3 text-sm font-semibold text-destructive">Budgets dépassés</h3>{exceeded.map(r=><p key={r.budget.id} className="mt-2 text-xs">{data.categories.find(c=>c.id===r.budget.categorie_id)?.nom} : {money(r.actual,'USD')} / {money(Number(r.budget.montant_prevu),'USD')}</p>)}</div>}</section>;
}
