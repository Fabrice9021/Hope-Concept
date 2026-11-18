import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { LockKeyhole, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import PasswordInput from '@/components/PasswordInput';
import { useSession } from '@/components/SessionContext';
import { supabase } from '@/integrations/supabase/client';
import { invokeStudio, businessError } from '@/lib/bookings';
export default function ClientLogin() {
  const { session, profile, loading } = useSession(); const [params] = useSearchParams(); const navigate = useNavigate();
  const [identifier, setIdentifier] = useState(params.get('identifier') || ''), [pin, setPin] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  if (session && !loading && profile?.role === 'client' && profile.actif) return <Navigate to="/client" replace />;
  async function submit(e: FormEvent) { e.preventDefault(); setBusy(true); setError(''); try { const tokens = await invokeStudio<{ access_token: string; refresh_token: string }>('client-login', { identifier: identifier.trim(), pin }); const result = await supabase.auth.setSession(tokens); if (result.error) throw result.error; setPin(''); navigate('/client', { replace: true }); } catch (e) { setError(businessError(e)); } finally { setBusy(false); } }
  return (
    <section className="studio-container py-4 sm:py-6">
      <div className="mx-auto grid max-h-[calc(100dvh-8rem)] max-w-4xl overflow-y-auto rounded-3xl border bg-card [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid-cols-2">
        <div className="relative hidden md:block">
          <img src="/assets/camera-editorial.png" alt="Univers photographique du studio" className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <div className="min-w-0 p-5 sm:p-6 lg:p-8">
          <Link to="/" className="inline-flex items-center gap-2 text-xs text-muted-foreground"><ArrowLeft size={14} />Retour au portail</Link>
          <LockKeyhole className="mb-3 mt-4 text-primary" size={26} />
          <p className="eyebrow mb-2 text-primary">Votre espace personnel</p>
          <h1 className="text-2xl font-semibold sm:text-3xl">Heureux de vous retrouver.</h1>
          <p className="my-4 text-sm leading-6 text-muted-foreground">Saisissez le téléphone ou le code de votre carte client, puis votre PIN à 6 chiffres.</p>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="client-identifier">Téléphone ou code client</Label>
              <Input id="client-identifier" value={identifier} onChange={e => setIdentifier(e.target.value)} autoComplete="username" required maxLength={40} placeholder="+243… ou STD-0001" className="h-12 rounded-xl" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="client-pin">PIN personnel</Label>
              <PasswordInput id="client-pin" value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} required minLength={6} maxLength={6} pattern="[0-9]{6}" inputMode="numeric" autoComplete="current-password" />
            </div>
            {error && <p role="alert" className="rounded-xl bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
            <Button type="submit" disabled={busy} className="studio-button w-full">{busy ? 'Connexion…' : 'Ouvrir mon espace'}</Button>
          </form>
          <p className="mt-4 text-xs leading-5 text-muted-foreground">PIN oublié ? Contactez le studio pour obtenir un nouveau PIN. L’accès est bloqué 15 minutes après 5 essais incorrects.</p>
          {session && profile?.role !== 'client' && <p className="mt-4 text-xs text-primary">Vous êtes connecté à l’équipe. Cette connexion remplacera votre session actuelle par celle du client.</p>}
        </div>
      </div>
    </section>
  );
}
