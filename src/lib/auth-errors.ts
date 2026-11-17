import { AuthApiError } from '@supabase/supabase-js';

export function authErrorMessage(error: unknown): string {
  if (error instanceof AuthApiError) {
    if (error.code === 'invalid_credentials') return 'Email ou mot de passe incorrect.';
    if (error.code === 'email_not_confirmed') return 'Veuillez confirmer votre adresse email avant de vous connecter.';
    if (error.status === 429) return 'Trop de tentatives. Patientez quelques minutes avant de réessayer.';
  }
  return 'Une erreur de connexion est survenue. Vérifiez votre connexion et réessayez.';
}
