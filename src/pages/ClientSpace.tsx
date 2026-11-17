import { Link, Navigate } from 'react-router-dom';
import { Images, LogOut, CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSession } from '@/components/SessionContext';
import { useBusinessData, useClientProfile } from '@/lib/bookings';
import BookingTable from '@/components/bookings/BookingTable';
import ClientProfileForm from '@/components/bookings/ClientProfileForm';
export default function ClientSpace({ section = 'accueil' }: { section?: 'accueil' | 'albums' | 'profil' }) {
  const { session, profile, loading, signOut } = useSession(); const allowed = !!session && !!profile?.actif && profile.role === 'client';
  const client = useClientProfile(allowed), query = useBusinessData(false, allowed);
  if (loading) return <p role="status" className="studio-container py-12">Vérification de votre connexion…</p>;
  if (!session) return <Navigate to="/client/login" replace />;
  if (!allowed) return <section className="studio-container py-12"><p className="mb-5">Cet espace est réservé aux comptes clients actifs.</p><Button asChild className="studio-button"><Link to="/">Retour au portail</Link></Button></section>;
  if (client.isPending || query.isPending) return <p role="status" className="studio-container py-12">Chargement de votre espace…</p>;
  if (client.isError || query.isError) return <section className="studio-container py-12"><p role="alert" className="mb-5 text-destructive">Impossible de charger votre espace.</p><Button className="studio-button" onClick={() => { void client.refetch(); void query.refetch(); }}>Réessayer</Button></section>;
  if (!client.data || !query.data) return <section className="studio-container py-12"><p className="mb-5">Votre compte client n’est plus actif. Contactez le studio.</p><Button className="studio-button" onClick={() => void signOut()}>Se déconnecter</Button></section>;
  const c = client.data, data = query.data;
  return <section className="studio-container py-10"><header className="mb-7 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow mb-3 text-primary">HOPE CONCEPT / {c.code_client}</p><h1 className="text-3xl font-semibold">{section === 'profil' ? 'Votre profil' : section === 'albums' ? 'Vos albums' : 'Bonjour ' + c.nom_complet.split(' ')[0] + '.'}</h1><p className="mt-3 text-sm text-muted-foreground">Vos prestations et vos paiements, dans votre espace privé.</p></div><Button variant="outline" className="studio-button bg-transparent" onClick={() => void signOut()}><LogOut size={15} />Se déconnecter</Button></header>{section === 'profil' ? <ClientProfileForm client={c} /> : section === 'albums' ? <div className="rounded-3xl border bg-card p-8"><Images size={35} className="mb-5 text-primary" /><h2 className="text-xl font-semibold">La livraison de vos albums arrive à l’étape 5.</h2><p className="mt-4 text-sm leading-7 text-muted-foreground">Votre connexion client est active. Aucun média privé n’est exposé tant que le module de livraison n’est pas raccordé.</p></div> : <><div className="mb-6 flex items-center gap-4 rounded-2xl border bg-card p-5"><CalendarDays size={30} className="text-primary" /><div><p className="font-semibold">Vos prestations & reçus</p><p className="mt-2 text-xs text-muted-foreground">Les paiements affichés sont ceux enregistrés par le studio.</p></div></div><BookingTable rows={data.bookings.filter(b => b.client_id === c.id)} data={data} readonly client={c} /></>}</section>;
}
