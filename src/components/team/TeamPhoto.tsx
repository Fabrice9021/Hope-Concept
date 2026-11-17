import { useQuery } from '@tanstack/react-query';
import { UserRound } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

export default function TeamPhoto({ path, name, large = false }: { path: string | null; name: string; large?: boolean }) {
  const query = useQuery({ queryKey: ['hope-team-photo', path], enabled: !!path, queryFn: async () => { const { data, error } = await supabase.storage.from('team-photos').createSignedUrl(path!, 3600); if (error) throw error; return data.signedUrl; }, staleTime: 1800000, refetchInterval: 1800000 });
  const style = large ? 'h-28 w-28 rounded-3xl' : 'h-16 w-16 rounded-2xl';
  return query.data ? <img src={query.data} alt={name} className={style + ' shrink-0 object-cover'} /> : <span className={style + ' flex shrink-0 items-center justify-center border border-primary/20 bg-primary/10 text-primary'}><UserRound size={large ? 42 : 28} strokeWidth={1.5} /></span>;
}
