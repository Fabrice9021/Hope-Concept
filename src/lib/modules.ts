import { LayoutDashboard, Camera, Wallet, UsersRound, ContactRound, Images, CalendarHeart, CalendarDays, QrCode, Settings2 } from 'lucide-react';
import type { Role } from '@/components/SessionContext';

export const teamRoles: Role[] = ['admin', 'gestionnaire', 'photographe'];
export const modules = [
  { path: '', title: 'Vue d’ensemble', icon: LayoutDashboard, roles: teamRoles, step: 0, description: 'Votre point de départ pour piloter le studio.' },
  { path: 'materiel', title: 'Matériel', icon: Camera, roles: teamRoles, step: 1, description: 'Inventaire, état du matériel, historique et valorisation du patrimoine.' },
  { path: 'finances', title: 'Finances', icon: Wallet, roles: ['admin', 'gestionnaire'] as Role[], step: 2, description: 'Transactions USD/CDF, charges, budgets et épargne. Le gestionnaire dispose d’un accès en lecture seule.' },
  { path: 'equipe', title: 'Capital humain', icon: UsersRound, roles: ['admin'] as Role[], step: 3, description: 'Équipe, rémunérations, paie et participation aux prestations.' },
  { path: 'clients', title: 'Clients', icon: ContactRound, roles: ['admin', 'gestionnaire'] as Role[], step: 4, description: 'Comptes clients, coordonnées, consentements et suivi des prestations.' },
  { path: 'reservations', title: 'Réservations', icon: CalendarDays, roles: ['admin', 'gestionnaire'] as Role[], step: 4, description: 'Catalogue, calendrier, demandes de réservation et paiements.' },
  { path: 'albums', title: 'Albums & livraisons', icon: Images, roles: teamRoles, step: 5, description: 'Albums privés, dépôt des médias, livraison et dates d’expiration.' },
  { path: 'evenements', title: 'Événements', icon: CalendarHeart, roles: teamRoles, step: 6, description: 'Galeries d’événements, consentement et recherche des photos par selfie.' },
  { path: 'qr', title: 'Centre QR codes', icon: QrCode, roles: ['admin'] as Role[], step: 7, description: 'QR du studio, clients, matériel et événements ; suivi, révocation, exports et impressions.' },
  { path: 'parametres', title: 'Paramètres', icon: Settings2, roles: ['admin'] as Role[], step: 7, description: 'Identité et logo, accès équipe, taux USD/CDF, conservation, journal et export sécurisé.' },
];
export const roleLabels: Record<Role, string> = { admin: 'Administrateur', gestionnaire: 'Gestionnaire', photographe: 'Photographe', client: 'Client' };
