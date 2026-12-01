import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Palette, ShieldCheck, UserRound, ArrowLeft, Mail, BadgeCheck } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { useSession } from '@/components/SessionContext';
import { useAccountDisplay } from '@/lib/account';
import { roleLabels } from '@/lib/modules';
import PersonalIdentity from '@/components/account/PersonalIdentity';
import AccountSecurity from '@/components/account/AccountSecurity';
import AppearanceSettings from '@/components/preferences/AppearanceSettings';
import { PwaSettings } from '@/components/pwa/PwaInstallation';
export default function Account() {
  const { session, profile, loading } = useSession();
  const display = useAccountDisplay();
  const [params, setParams] = useSearchParams();
  const value = ['profile', 'appearance', 'security'].includes(params.get('tab') || '') ? params.get('tab')! : 'profile';
  if (loading) return <p role="status" className="p-8">Chargement de votre compte…</p>;
  if (!session) return <Navigate to="/admin/login" replace />;
  if (!profile?.actif) return <p role="alert" className="p-8">Votre compte n’est pas actif. Contactez le studio.</p>;
  const client = profile.role === 'client';
  return <div className={'reveal space-y-6 ' + (client ? 'studio-container py-8' : '')}><Link to={client ? '/client' : '/admin'} className="inline-flex items-center gap-2 text-xs text-muted-foreground hover:text-primary"><ArrowLeft size={14} />Retour à mon espace</Link><header className="flex flex-wrap items-center gap-5 rounded-3xl border bg-card p-6 sm:p-8"><Avatar className="h-20 w-20 rounded-3xl"><AvatarImage src={display.avatar || undefined} alt="" /><AvatarFallback className="rounded-3xl bg-primary/15 text-2xl font-semibold text-primary">{display.initials}</AvatarFallback></Avatar><div className="min-w-0 flex-1"><p className="eyebrow mb-2 text-primary">Votre espace personnel</p><h1 className="break-words text-2xl font-semibold sm:text-3xl">{display.displayName}</h1><div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground"><span className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5"><BadgeCheck size={14} className="text-primary" />{roleLabels[profile.role]}</span>{!client && <span className="inline-flex items-center gap-1.5 break-all"><Mail size={14} />{session.user.email}</span>}</div></div>{client && <Button asChild variant="outline" className="studio-button bg-transparent"><Link to="/client/profil">Coordonnées & PIN</Link></Button>}</header><Tabs value={value} onValueChange={tab => setParams({ tab }, { replace: true })} className="space-y-6"><TabsList className="h-auto w-full justify-start gap-1 rounded-2xl border bg-card p-1.5 sm:w-fit">{[{ id: 'profile', title: 'Mon profil', icon: UserRound }, { id: 'appearance', title: 'Apparence', icon: Palette }, { id: 'security', title: 'Sécurité', icon: ShieldCheck }].map(({ id, title, icon: Icon }) => <TabsTrigger key={id} value={id} className="flex-1 gap-2 rounded-xl px-3 py-3 text-xs sm:flex-none sm:px-5 sm:text-sm"><Icon size={16} />{title}</TabsTrigger>)}</TabsList><TabsContent value="profile"><PersonalIdentity key={session.user.id} /></TabsContent><TabsContent value="appearance"><div className="space-y-6"><AppearanceSettings /><PwaSettings /></div></TabsContent><TabsContent value="security"><AccountSecurity /></TabsContent></Tabs></div>;
}
