import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { invokeStudio, businessError } from '@/lib/bookings';
export default function QrRedirect() {
  const { token = '' } = useParams(), navigate = useNavigate();
  const valid = /^[a-f0-9]{32}$/.test(token);
  const query = useQuery({ queryKey: ['hope-qr-open', token], enabled: valid, queryFn: () => invokeStudio<{ path: string }>('studio-qr', { token }), staleTime: Infinity, gcTime: 0, retry: false, refetchOnWindowFocus: false, refetchOnReconnect: false });
  useEffect(() => { const path = query.data?.path; if (path?.startsWith('/') && !path.startsWith('//')) navigate(path, { replace: true }); }, [query.data, navigate]);
  return <section className="studio-container py-16"><div className="mx-auto max-w-lg rounded-3xl border bg-card p-9 text-center"><QrCode size={40} className="mx-auto mb-5 text-primary" /><h1 className="text-2xl font-semibold">{!valid || query.isError ? 'Ce QR ne peut pas être ouvert.' : 'Ouverture de votre QR…'}</h1><p role={query.isError ? 'alert' : 'status'} className="my-5 text-sm leading-7 text-muted-foreground">{!valid ? 'Le QR est invalide.' : query.isError ? businessError(query.error) : 'Vérification de la destination et de sa disponibilité.'}</p>{query.isError && <Button className="studio-button mr-3" onClick={() => void query.refetch()}>Réessayer</Button>}<Button asChild variant="outline" className="studio-button bg-transparent"><Link to="/studio">Site du studio</Link></Button></div></section>;
}
