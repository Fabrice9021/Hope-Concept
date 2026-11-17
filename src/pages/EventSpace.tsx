import { useState, type FormEvent } from 'react';
import { Link, Outlet, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, ScanFace, ShieldCheck, Camera, LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function EventLayout() {
  return <section className="studio-container py-10 sm:py-16"><div className="mx-auto max-w-3xl"><p className="eyebrow mb-4 text-center text-primary">Espace événement / Vos instants partagés</p><Outlet /><div className="mt-7 flex flex-wrap justify-center gap-5 text-[10px] text-muted-foreground"><span className="flex items-center gap-2"><ShieldCheck size={14} className="text-primary" /> Consentement avant toute recherche</span><span className="flex items-center gap-2"><LockKeyhole size={14} className="text-primary" /> Respect de votre vie privée</span></div></div></section>;
}
export function EventEntry() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  function submit(event: FormEvent) { event.preventDefault(); if (!/^[A-Z0-9]{6}$/.test(code.trim().toUpperCase())) { setError('Saisissez un code de 6 lettres ou chiffres.'); return; } navigate('/e/' + code.trim().toUpperCase()); }
  return <div className="rounded-3xl border bg-card p-8 text-center sm:p-12"><span className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary"><ScanFace size={32} strokeWidth={1.3} /></span><h1 className="text-3xl font-medium tracking-tight sm:text-4xl">Vous y étiez.<br />Vos souvenirs aussi.</h1><p className="mx-auto mb-8 mt-5 max-w-md text-sm leading-7 text-muted-foreground">Saisissez le code qui figure sur l’invitation ou le QR code de votre événement pour accéder à sa page.</p><form onSubmit={submit} className="mx-auto max-w-sm text-left"><Label htmlFor="event-code" className="mb-2 block text-xs">Code de l’événement</Label><div className="flex gap-3"><Input id="event-code" value={code} onChange={e => { setCode(e.target.value.toUpperCase()); setError(''); }} maxLength={6} required autoComplete="off" placeholder="ABC123" className="h-12 rounded-xl text-center font-mono tracking-[.3em] uppercase" /><Button type="submit" className="studio-button h-12 px-4" aria-label="Accéder à la page de l’événement"><ArrowRight size={18} /></Button></div>{error && <p role="alert" className="mt-3 text-xs text-destructive">{error}</p>}</form><p className="mx-auto mt-8 max-w-md rounded-xl border bg-muted/40 p-4 text-xs leading-6 text-muted-foreground">Les galeries événementielles et la recherche par selfie seront disponibles à l’étape 6. Aucune reconnaissance faciale n’est effectuée actuellement.</p></div>;
}
export default function EventSpace() {
  const { code } = useParams();
  const valid = /^[A-Z0-9]{6}$/i.test(code || '');
  return <div className="rounded-3xl border bg-card p-8 text-center sm:p-12"><Camera size={38} strokeWidth={1.3} className="mx-auto mb-6 text-primary" /><p className="eyebrow mb-4">{valid ? `Code ${code?.toUpperCase()}` : 'Code invalide'}</p><h1 className="text-3xl font-medium tracking-tight">{valid ? 'Les galeries arrivent bientôt.' : 'Vérifiez le code de votre événement.'}</h1><p className="mx-auto my-6 max-w-md text-sm leading-7 text-muted-foreground">{valid ? 'Cette adresse est prête pour accueillir une page événement. Aucun événement ne peut encore être vérifié : le module sera activé à l’étape 6.' : 'Le code doit contenir 6 lettres ou chiffres. Retrouvez-le sur votre invitation ou demandez-le à l’organisateur.'}</p><p className="mx-auto mb-7 max-w-md text-xs leading-6 text-muted-foreground">Votre caméra n’est pas activée et aucune donnée biométrique n’est collectée.</p><Button asChild variant="outline" className="studio-button bg-transparent"><Link to="/evenement">Saisir un autre code <ArrowRight size={14} /></Link></Button></div>;
}
