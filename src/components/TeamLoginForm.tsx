import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { useTheme } from 'next-themes';
import { Eye, EyeOff } from 'lucide-react';
import { authUiClient } from '@/lib/auth-ui-client';
import { Button } from '@/components/ui/button';

export default function TeamLoginForm() {
  const { resolvedTheme } = useTheme();
  const [visible, setVisible] = useState(false);
  const [passwordContainer, setPasswordContainer] = useState<HTMLElement | null>(null);
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = container.current;
    if (!root) return;
    const update = () => {
      const input = root.querySelector<HTMLInputElement>('input[name="password"]');
      if (input && input.parentElement) {
        input.type = visible ? 'text' : 'password';
        input.style.paddingRight = '3rem';
        input.parentElement.classList.add('relative');
        setPasswordContainer(input.parentElement);
      }
    };
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [visible]);
  const dark = resolvedTheme === 'dark';
  const visibilityLabel = visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe';
  // Auth UI recrée son conteneur interne à chaque rendu : garder cet élément stable évite de réinitialiser les champs lors des mises à jour du bouton.
  const authForm = useMemo(() => <Auth supabaseClient={authUiClient} view="sign_in" showLinks={false} providers={[]} redirectTo={new URL('/auth/callback', window.location.origin).href} theme={dark ? 'dark' : 'light'} appearance={{ theme: ThemeSupa, variables: { default: { colors: { brand: 'hsl(var(--primary))', brandAccent: 'hsl(var(--primary) / .9)', brandButtonText: 'hsl(var(--primary-foreground))', inputText: dark ? '#f5f2ec' : '#203145', inputBackground: 'transparent', inputBorder: dark ? '#34465a' : '#d6d0c7', inputPlaceholder: dark ? '#a5afbb' : '#647181', defaultButtonBackground: 'transparent', messageText: dark ? '#fda4a4' : '#b91c1c' }, radii: { borderRadiusButton: '12px', inputBorderRadius: '12px' }, fonts: { bodyFontFamily: 'DM Sans, sans-serif', inputFontFamily: 'DM Sans, sans-serif', buttonFontFamily: 'DM Sans, sans-serif', labelFontFamily: 'DM Sans, sans-serif' }, space: { inputPadding: '13px 14px', buttonPadding: '13px 15px' } } } }} localization={{ variables: { sign_in: { email_label: 'Adresse email', password_label: 'Mot de passe', email_input_placeholder: 'vous@exemple.com', password_input_placeholder: 'Votre mot de passe', button_label: 'Se connecter', loading_button_label: 'Connexion en cours…', link_text: 'Se connecter' } } }} />, [dark]);
  return <div ref={container}>
    {authForm}
    {passwordContainer && createPortal(<Button type="button" variant="ghost" size="icon" className="absolute bottom-1 right-1 h-10 w-10 rounded-lg text-primary" aria-label={visibilityLabel} title={visibilityLabel} aria-controls="password" aria-pressed={visible} onClick={() => setVisible(value => !value)}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</Button>, passwordContainer)}
  </div>;
}
