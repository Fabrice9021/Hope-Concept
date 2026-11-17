import { supabase } from '@/integrations/supabase/client';
import { authErrorMessage } from '@/lib/auth-errors';

// Auth UI ne traduit pas les erreurs renvoyées par le serveur.
const localizedAuth = new Proxy(supabase.auth, {
  get(target, property) {
    if (property === 'signInWithPassword') {
      return async (credentials: Parameters<typeof target.signInWithPassword>[0]) => {
        const result = await target.signInWithPassword(credentials);
        if (result.error) result.error.message = authErrorMessage(result.error);
        return result;
      };
    }
    const value = Reflect.get(target, property, target);
    return typeof value === 'function' ? value.bind(target) : value;
  },
});

export const authUiClient = new Proxy(supabase, {
  get(target, property) {
    if (property === 'auth') return localizedAuth;
    const value = Reflect.get(target, property, target);
    return typeof value === 'function' ? value.bind(target) : value;
  },
});
