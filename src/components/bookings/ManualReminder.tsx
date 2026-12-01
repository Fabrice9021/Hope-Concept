import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
export default function ManualReminder({ phone, initialText, label = 'Relancer par WhatsApp' }: { phone: string; initialText: string; label?: string }) {
  const [open, setOpen] = useState(false), [message, setMessage] = useState(initialText);
  const number = phone.replace(/[\s()+.-]/g, '');
  const valid = /^[1-9][0-9]{7,14}$/.test(number);
  return <><Button type="button" variant="outline" size="sm" className="rounded-xl bg-transparent" disabled={!valid} title={valid ? undefined : 'Un numéro international valide est requis.'} onClick={() => { setMessage(initialText); setOpen(true); }}><MessageCircle size={14} />{label}</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-w-lg rounded-3xl"><DialogHeader><DialogTitle>Préparer un message WhatsApp</DialogTitle><DialogDescription>Vérifiez le destinataire et le texte. L’application ouvre WhatsApp ; vous choisissez vous-même d’envoyer le message.</DialogDescription></DialogHeader><p className="text-sm font-semibold">Destinataire : {phone}</p><div className="space-y-2"><Label htmlFor="manual-reminder-message">Message à relire avant envoi</Label><Textarea id="manual-reminder-message" value={message} onChange={e => setMessage(e.target.value)} maxLength={2000} className="min-h-48 rounded-2xl" /></div><p className="text-xs leading-5 text-muted-foreground">Il s’agit d’une relance manuelle : aucun envoi automatique ni historique de message envoyé n’est enregistré.</p><Button asChild className="studio-button" disabled={!message.trim()}><a href={'https://wa.me/' + number + '?text=' + encodeURIComponent(message)} target="_blank" rel="noopener noreferrer" onClick={e => { if (!message.trim()) e.preventDefault(); else setOpen(false); }}><MessageCircle size={16} />Ouvrir WhatsApp</a></Button></DialogContent></Dialog></>;
}
