import { useSession } from '@/components/SessionContext';
export function useAccountDisplay() {
  const { session, profile } = useSession();
  const metadata = session?.user.user_metadata;
  const displayName = typeof metadata?.hope_display_name === 'string' && metadata.hope_display_name.trim() ? metadata.hope_display_name.trim() : profile?.nom_complet || 'Mon compte';
  const value = metadata?.hope_avatar;
  const avatar = typeof value === 'string' && value.length <= 60000 && /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(value) ? value : null;
  return { displayName, avatar, initials: displayName.split(/\s+/).slice(0, 2).map((part: string) => part[0]).join('').toUpperCase() };
}
