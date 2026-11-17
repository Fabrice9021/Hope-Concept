import { Camera, Wallet, TrendingDown, ClipboardList } from 'lucide-react';
import { currentValue, money, type Equipment } from '@/lib/equipment';

export default function EquipmentMetrics({ items }: { items: Equipment[] }) {
  const sum = (currency: 'USD' | 'CDF', current: boolean) => items.filter(e => e.devise === currency).reduce((total,e) => total + (current ? currentValue(e) ?? 0 : Number(e.prix_acquisition)),0);
  const missing = items.filter(e => Number(e.prix_acquisition) === 0 || !e.date_acquisition).length;
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[
    { icon: Camera, title: 'Équipements', value: String(items.length), note: `${items.filter(e => e.etat === 'bon_etat').length} en bon état` },
    { icon: Wallet, title: 'Valeur d’acquisition', value: money(sum('USD',false),'USD'), note: money(sum('CDF',false),'CDF') },
    { icon: TrendingDown, title: 'Valeur actuelle calculable', value: money(sum('USD',true),'USD'), note: money(sum('CDF',true),'CDF') },
    { icon: ClipboardList, title: 'Fiches à compléter', value: String(missing), note: 'Prix à 0 ou date d’acquisition absente' },
  ].map(({icon: Icon,title,value,note}) => <div key={title} className="rounded-2xl border bg-card p-5"><div className="mb-4 flex items-center justify-between gap-2"><p className="text-[11px] text-muted-foreground">{title}</p><Icon size={17} strokeWidth={1.5} className="text-primary" /></div><p className="text-2xl font-semibold tracking-tight">{value}</p><p className="mt-2 text-[10px] text-muted-foreground">{note}</p></div>)}</div>;
}
