import { Monitor, Moon, Sun, Check } from 'lucide-react';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { palettes, useAppearance } from './AppearanceProvider';
export default function ThemeMenu() {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { palette, update } = useAppearance();
  const Icon = theme === 'system' ? Monitor : resolvedTheme === 'dark' ? Moon : Sun;
  return <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" size="icon" className="h-10 w-10 rounded-xl bg-card" aria-label="Choisir le thème"><Icon size={18} /></Button></DropdownMenuTrigger><DropdownMenuContent align="end" className="w-56 rounded-2xl p-2"><DropdownMenuLabel className="text-xs text-muted-foreground">Mode d’affichage</DropdownMenuLabel>{[{ id: 'light', label: 'Clair', icon: Sun }, { id: 'dark', label: 'Sombre', icon: Moon }, { id: 'system', label: 'Automatique', icon: Monitor }].map(({ id, label, icon: ItemIcon }) => <DropdownMenuItem key={id} className="gap-3 rounded-xl p-2.5" onSelect={() => setTheme(id)}><ItemIcon size={16} /><span className="flex-1">{label}</span>{theme === id && <Check size={15} />}</DropdownMenuItem>)}<DropdownMenuSeparator /><DropdownMenuLabel className="text-xs text-muted-foreground">Couleurs</DropdownMenuLabel>{palettes.map(p => <DropdownMenuItem key={p.id} className="gap-3 rounded-xl p-2.5" onSelect={() => update({ palette: p.id })}><span className="h-3 w-3 rounded-full" style={{ background: p.color }} /><span className="flex-1">{p.name}</span>{palette === p.id && <Check size={15} />}</DropdownMenuItem>)}</DropdownMenuContent></DropdownMenu>;
}
