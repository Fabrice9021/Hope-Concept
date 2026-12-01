import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useSession } from '@/components/SessionContext';

export const palettes = [
  { id: 'hope', name: 'Signature HOPE', color: '#9a6a16', description: 'Or chaleureux & bleu profond' },
  { id: 'sapphire', name: 'Saphir', color: '#2356c4', description: 'Bleu affirmé & surfaces épurées' },
  { id: 'emerald', name: 'Émeraude', color: '#13835c', description: 'Vert élégant & tons naturels' },
  { id: 'plum', name: 'Prune', color: '#8844ad', description: 'Violet créatif & tons doux' },
] as const;
type Palette = typeof palettes[number]['id'];
type Preferences = { palette: Palette; density: 'comfortable' | 'compact'; motion: boolean };
const defaults: Preferences = { palette: 'hope', density: 'comfortable', motion: true };
type AppearanceState = Preferences & { update: (changes: Partial<Preferences>) => void; reset: () => void };
const AppearanceContext = createContext<AppearanceState | null>(null);
function load(key: string): Preferences {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '{}');
    return { palette: palettes.some(p => p.id === value?.palette) ? value.palette : 'hope', density: value?.density === 'compact' ? 'compact' : 'comfortable', motion: value?.motion !== false };
  } catch { return defaults; }
}
export default function AppearanceProvider({ children }: { children: ReactNode }) {
  const { session } = useSession();
  const key = 'hope-appearance:' + (session?.user.id || 'visitor');
  const [state, setState] = useState<{ key: string; preferences: Preferences }>(() => ({ key, preferences: load(key) }));
  const preferences = state.key === key ? state.preferences : load(key);
  useEffect(() => {
    document.documentElement.dataset.palette = preferences.palette;
    document.documentElement.dataset.density = preferences.density;
    document.documentElement.dataset.motion = preferences.motion ? 'on' : 'off';
  }, [preferences.palette, preferences.density, preferences.motion]);
  function update(changes: Partial<Preferences>) {
    const next = { ...preferences, ...changes };
    setState({ key, preferences: next });
    try { localStorage.setItem(key, JSON.stringify(next)); } catch { /* Préférences utilisables même si le navigateur bloque le stockage. */ }
  }
  return <AppearanceContext.Provider value={{ ...preferences, update, reset: () => update(defaults) }}>{children}</AppearanceContext.Provider>;
}
export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error('AppearanceProvider requis');
  return context;
}
