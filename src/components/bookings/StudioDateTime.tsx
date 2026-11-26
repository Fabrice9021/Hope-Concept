import { useState } from 'react';
import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import { Calendar } from '@/components/ui/calendar';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { selectClass } from '@/lib/bookings';

export default function StudioDateTime({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const day = parseISO(value.slice(0, 10));
  const hour = value.slice(11, 13), minute = value.slice(14, 16);
  return <div className="space-y-2">
    <span id={id + '-label'} className="text-sm font-medium">{label}</span>
    <div className="flex flex-wrap gap-2">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild><Button id={id} type="button" variant="outline" aria-labelledby={id + '-label'} className="h-11 flex-1 justify-start rounded-xl bg-background px-3 font-normal"><CalendarDays size={16} className="text-primary" />{format(day, 'dd/MM/yyyy')}</Button></PopoverTrigger>
        <PopoverContent align="start" className="w-auto rounded-2xl p-1"><Calendar mode="single" locale={fr} weekStartsOn={1} selected={day} defaultMonth={day} onSelect={selected => { if (selected) { onChange(format(selected, 'yyyy-MM-dd') + 'T' + hour + ':' + minute); setOpen(false); } }} className="rounded-xl" /></PopoverContent>
      </Popover>
      <div className="flex items-center gap-1">
        <select aria-label={label + ' : heure'} value={hour} onChange={e => onChange(value.slice(0, 11) + e.target.value + ':' + minute)} className={selectClass + ' w-16 px-2'}>{Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0')).map(v => <option key={v}>{v}</option>)}</select>
        <span>:</span>
        <select aria-label={label + ' : minutes'} value={minute} onChange={e => onChange(value.slice(0, 14) + e.target.value)} className={selectClass + ' w-16 px-2'}>{Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0')).map(v => <option key={v}>{v}</option>)}</select>
      </div>
    </div>
  </div>;
}
