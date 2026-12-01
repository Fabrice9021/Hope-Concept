import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
type PwaState = {
  installed: boolean; online: boolean; canInstall: boolean; installing: boolean; updateAvailable: boolean; workerReady: boolean;
  checking: boolean; updating: boolean; error: string; dialogOpen: boolean;
  openInstall: () => void; closeInstall: () => void; install: () => Promise<void>; checkUpdate: () => Promise<void>; applyUpdate: () => void;
};
const PwaContext = createContext<PwaState | null>(null);
function standalone() {
  return window.matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}
export default function PwaProvider({ children }: { children: ReactNode }) {
  const [installed, setInstalled] = useState(standalone), [online, setOnline] = useState(navigator.onLine);
  const [prompt, setPrompt] = useState<InstallEvent | null>(null), [installing, setInstalling] = useState(false);
  const [updateAvailable, setUpdateAvailable] = useState(false), [workerReady, setWorkerReady] = useState(false);
  const [checking, setChecking] = useState(false), [updating, setUpdating] = useState(false), [error, setError] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const registration = useRef<ServiceWorkerRegistration | null>(null);
  const requestedUpdate = useRef(false);
  useEffect(() => {
    const onlineEvent = () => setOnline(true), offlineEvent = () => setOnline(false);
    const beforeInstall = (event: Event) => { event.preventDefault(); setPrompt(event as InstallEvent); };
    const appInstalled = () => { setInstalled(true); setPrompt(null); };
    const display = window.matchMedia('(display-mode: standalone)');
    const displayChanged = () => setInstalled(standalone());
    window.addEventListener('online', onlineEvent); window.addEventListener('offline', offlineEvent);
    window.addEventListener('beforeinstallprompt', beforeInstall); window.addEventListener('appinstalled', appInstalled);
    display.addEventListener('change', displayChanged);
    return () => { window.removeEventListener('online', onlineEvent); window.removeEventListener('offline', offlineEvent); window.removeEventListener('beforeinstallprompt', beforeInstall); window.removeEventListener('appinstalled', appInstalled); display.removeEventListener('change', displayChanged); };
  }, []);
  useEffect(() => {
    if (!import.meta.env.PROD || !window.isSecureContext || !('serviceWorker' in navigator)) return;
    let active = true;
    let current: ServiceWorkerRegistration | null = null;
    let watched: ServiceWorker | null = null;
    const stateChanged = () => {
      if (!active || !watched) return;
      if (watched.state === 'installed' && navigator.serviceWorker.controller) setUpdateAvailable(true);
      if (watched.state === 'activated') setWorkerReady(true);
      if (watched.state === 'redundant') setError('L’installation ou la mise à jour du mode application a échoué. Réessayez avec une connexion stable.');
    };
    const updateFound = () => {
      watched?.removeEventListener('statechange', stateChanged);
      watched = current?.installing || null;
      watched?.addEventListener('statechange', stateChanged);
    };
    async function register() {
      try {
        current = await navigator.serviceWorker.register('/hope-sw.js', { scope: '/', updateViaCache: 'none' });
        if (!active) return;
        registration.current = current;
        setWorkerReady(!!current.active);
        setUpdateAvailable(!!current.waiting);
        current.addEventListener('updatefound', updateFound); updateFound();
        void navigator.serviceWorker.ready.then(() => { if (active) setWorkerReady(true); });
      } catch { if (active) setError('Le mode application n’a pas pu être initialisé. Vérifiez la connexion et l’adresse HTTPS de l’application.'); }
    }
    const check = () => { if (navigator.onLine && registration.current) void registration.current.update().catch(() => {}); };
    const controllerChanged = () => { if (requestedUpdate.current) window.location.reload(); };
    if (document.readyState === 'complete') void register(); else window.addEventListener('load', register, { once: true });
    window.addEventListener('focus', check); window.addEventListener('online', check);
    navigator.serviceWorker.addEventListener('controllerchange', controllerChanged);
    const timer = window.setInterval(check, 60 * 60 * 1000);
    return () => { active = false; window.removeEventListener('load', register); window.removeEventListener('focus', check); window.removeEventListener('online', check); navigator.serviceWorker.removeEventListener('controllerchange', controllerChanged); current?.removeEventListener('updatefound', updateFound); watched?.removeEventListener('statechange', stateChanged); window.clearInterval(timer); };
  }, []);
  async function install() {
    if (!prompt || installing) return;
    setInstalling(true); setError('');
    try { await prompt.prompt(); await prompt.userChoice; setPrompt(null); }
    catch { setError('L’installation n’a pas pu démarrer. Utilisez le menu d’installation de votre navigateur.'); }
    finally { setInstalling(false); }
  }
  async function checkUpdate() {
    if (!registration.current || checking) return;
    setChecking(true); setError('');
    try { await registration.current.update(); setUpdateAvailable(!!registration.current.waiting); }
    catch { setError('La recherche de mise à jour a échoué. Vérifiez votre connexion.'); }
    finally { setChecking(false); }
  }
  function applyUpdate() {
    const waiting = registration.current?.waiting;
    if (!waiting || !online || updating) return;
    if (!window.confirm('Enregistrez vos modifications avant de continuer. L’application va se recharger pour appliquer la mise à jour. Continuer ?')) return;
    requestedUpdate.current = true; setUpdating(true); waiting.postMessage({ type: 'HOPE_ACTIVATE_UPDATE' });
  }
  return <PwaContext.Provider value={{ installed, online, canInstall: !!prompt && !installed, installing, updateAvailable, workerReady, checking, updating, error, dialogOpen, openInstall: () => setDialogOpen(true), closeInstall: () => setDialogOpen(false), install, checkUpdate, applyUpdate }}>{children}</PwaContext.Provider>;
}
export function usePwa() {
  const value = useContext(PwaContext);
  if (!value) throw new Error('PwaProvider requis');
  return value;
}
