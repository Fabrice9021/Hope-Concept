import { Link } from 'react-router-dom';
import { Aperture, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return <section className="studio-container py-24 text-center"><Aperture size={44} strokeWidth={1.2} className="mx-auto mb-6 text-primary" /><p className="eyebrow mb-4">Erreur 404</p><h1 className="text-4xl font-semibold tracking-tight">Cette page est hors champ.</h1><p className="my-6 text-sm text-muted-foreground">La page recherchée n’existe pas ou a été déplacée.</p><Button asChild className="studio-button"><Link to="/"><ArrowLeft size={15} /> Retour à l’accueil</Link></Button></section>;
}
