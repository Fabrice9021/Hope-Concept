import { useState, type FormEvent } from 'react';
import { Link, Outlet, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, CalendarHeart, ShieldCheck, LockKeyhole, Download, ScanFace } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { invokeStudio, businessError } from '@/lib/bookings';
import { expiryDate, saveBlob } from '@/lib/delivery';
type GuestMedia = { id: string; nom: string; mime: string; taille: number; url: string };
type GuestGallery = { album: { titre: string; expire_at: string }; event: { date: string; lieu: string }; media: GuestMedia[]; total: number };
export function EventLayout() {
  return <section className="studio-container py-10 sm:py-16"><div className="mx-auto max-w-5xl"><p className="eyebrow mb-4 text-center text-primary">Espace événement / Vos instants partagés</p><Outlet /><div className="mt-7 flex flex-wrap justify-center gap-5 text-xs text-muted-foreground"><span className="flex items-center gap-2"><ShieldCheck size={14} className="text-primary" />Aucune donnée biométrique collectée</span><span className="flex items-center gap-2"><LockKeyhole size={14} className="text-primary" />Liens temporaires et galerie privée</span></div></div></section>;
}
export function EventEntry() {
  const navigate = useNavigate();
  const [code, setCode] = useState(''), [error, setError] = useState('');
  function submit(event: FormEvent) { event.preventDefault(); const value = code.trim().toUpperCase(); if (!/^[A-F0-9]{32}$/.test(value)) { setError('Saisissez les 32 caractères du code fourni par le studio.'); return; } navigate('/e/' + value); }
  return <div className="mx-auto max-w-2xl rounded-3xl border bg-card p-8 text-center sm:p-12"><span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary"><CalendarHeart size={32} strokeWidth={1.3} /></span><h1 className="text-3xl font-medium tracking-tight sm:text-4xl">Vous y étiez.<br />Vos souvenirs aussi.</h1><p className="mx-auto mb-8 mt-5 max-w-md text-sm leading-7 text-muted-foreground">Utilisez le lien privé ou le code transmis par l’organisateur. Le code donne accès à toute la galerie : gardez-le entre participants.</p><form onSubmit={submit} className="mx-auto max-w-md text-left"><Label htmlFor="event-code" className="mb-2 block text-xs">Code privé de l’événement</Label><div className="flex gap-3"><Input id="event-code" value={code} onChange={e => { setCode(e.target.value.toUpperCase()); setError(''); }} maxLength={32} required autoComplete="off" placeholder="Code de 32 caractères" className="h-12 rounded-xl font-mono uppercase" /><Button type="submit" className="studio-button h-12 px-4" aria-label="Ouvrir la galerie"><ArrowRight size={18} /></Button></div>{error && <p role="alert" className="mt-3 text-xs text-destructive">{error}</p>}</form><Button asChild variant="outline" className="studio-button mt-6 bg-transparent"><Link to="/client/albums">Accéder avec mon compte client</Link></Button><p className="mt-6 text-xs leading-6 text-muted-foreground">Recherche par selfie non disponible. Votre caméra n’est pas activée.</p></div>;
}
function GuestMediaCard({ media, code }: { media: GuestMedia; code: string }) {
  const [busy, setBusy] = useState(false);
  async function download() {
    setBusy(true);
    try { const result = await invokeStudio<{ url: string; nom: string }>('studio-event-gallery', { action: 'download', code, media_id: media.id }); const response = await fetch(result.url); if (!response.ok) throw new Error('Lien expiré. Réessayez le téléchargement.'); saveBlob(await response.blob(), result.nom); }
    catch (e) { toast.error(businessError(e)); } finally { setBusy(false); }
  }
  return <article className="overflow-hidden rounded-2xl border bg-card"><div className="aspect-[4/3] bg-muted/40">{media.mime.startsWith('video/') ? <video src={media.url} controls preload="metadata" className="h-full w-full object-contain" /> : <a href={media.url} target="_blank" rel="noreferrer"><img src={media.url} alt={media.nom} className="h-full w-full object-contain" loading="lazy" /></a>}</div><div className="p-4"><p className="truncate text-sm font-medium">{media.nom}</p><Button variant="outline" className="mt-4 rounded-xl bg-transparent" size="sm" disabled={busy} onClick={() => void download()}><Download size={14} />{busy ? 'Téléchargement…' : 'Télécharger'}</Button></div></article>;
}
export default function EventSpace() {
  const { code = '' } = useParams();
  return <EventGallery key={code.toUpperCase()} code={code.toUpperCase()} />;
}
function EventGallery({ code }: { code: string }) {
  const valid = /^[A-F0-9]{32}$/i.test(code);
  const [page, setPage] = useState(0);
  const query = useQuery({ queryKey: ['hope-guest-gallery', code, page], enabled: valid, queryFn: () => invokeStudio<GuestGallery>('studio-event-gallery', { action: 'list', code, page }), staleTime: 40000, refetchInterval: 45000, retry: false });
  if (!valid || query.isError) return <div className="rounded-3xl border bg-card p-8 text-center"><LockKeyhole size={38} className="mx-auto mb-5 text-primary" /><h1 className="text-2xl font-semibold">Galerie indisponible</h1><p role="alert" className="my-5 text-sm text-muted-foreground">{!valid ? 'Le code doit contenir 32 caractères. Demandez le lien privé au studio.' : businessError(query.error)}</p>{valid && <Button className="studio-button mr-3" onClick={() => void query.refetch()}>Réessayer</Button>}<Button asChild variant="outline" className="studio-button bg-transparent"><Link to="/evenement">Saisir un autre code</Link></Button></div>;
  if (query.isPending || !query.data) return <p role="status" className="rounded-3xl border bg-card p-10 text-center">Vérification de votre accès à la galerie…</p>;
  const data = query.data;
  return <div className="space-y-6"><header className="rounded-3xl border bg-card p-7"><h1 className="text-3xl font-semibold">{data.album.titre}</h1><p className="mt-3 text-sm text-muted-foreground">{data.event.date} · {data.event.lieu || 'Événement HOPE CONCEPT'} · {data.total} média(s)</p><p className="mt-4 text-sm text-primary">Disponible jusqu’au {expiryDate(data.album.expire_at)}</p></header><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{data.media.map(m => <GuestMediaCard key={m.id} media={m} code={code.toUpperCase()} />)}</div><div className="flex items-center justify-center gap-4"><Button variant="outline" className="studio-button bg-transparent" disabled={page === 0} onClick={() => setPage(p => p - 1)}>Précédent</Button><span className="text-sm">Page {page + 1} / {Math.max(1, Math.ceil(data.total / 24))}</span><Button variant="outline" className="studio-button bg-transparent" disabled={(page + 1) * 24 >= data.total} onClick={() => setPage(p => p + 1)}>Suivant</Button></div><div className="flex items-start gap-3 rounded-2xl border bg-card p-5"><ScanFace className="shrink-0 text-primary" size={24} /><div><h2 className="font-semibold">Recherche par selfie : non activée</h2><p className="mt-2 text-xs leading-6 text-muted-foreground">Aucun selfie ni gabarit biométrique n’est collecté. Cette fonctionnalité nécessite un service de reconnaissance et un consentement spécifique, avec des règles de conservation et de suppression.</p></div></div></div>;
}
