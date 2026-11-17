import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Images, CalendarHeart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDeliveryData } from '@/lib/delivery';
import AlbumForm from '@/components/delivery/AlbumForm';
import AlbumBrowser from '@/components/delivery/AlbumBrowser';
export default function Deliveries({ events = false }: { events?: boolean }) {
  const query = useDeliveryData(), [params] = useSearchParams();
  const [form, setForm] = useState(false);
  const Icon = events ? CalendarHeart : Images;
  const bookingId = params.get('booking') || undefined;
  const data = query.data;
  const directory = data ? { ...data.directory, bookings: data.directory.bookings.filter(b => !data.albums.some(a => a.booking_id === b.id)) } : undefined;
  const alreadyLinked = !!bookingId && !!data?.albums.some(a => a.booking_id === bookingId);
  return <div className="reveal space-y-6"><header className="flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow mb-3 flex items-center gap-2 text-primary"><Icon size={18} />HOPE CONCEPT / {events ? 'Événements' : 'Livraison'}</p><h1 className="text-3xl font-semibold">{events ? 'Des souvenirs à partager.' : 'Albums & livraisons'}</h1><p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">{events ? 'Galeries privées pour les clients invités, partage par code facultatif. Aucune reconnaissance faciale active.' : 'Des originaux privés, reliés à vos prestations. Publiez au bon moment et maîtrisez la durée d’accès.'}</p></div>{!alreadyLinked && <Button className="studio-button" disabled={!directory || !events && !directory.bookings.length} onClick={() => setForm(true)}><Plus size={16} />{events ? 'Créer un événement' : 'Créer un album'}</Button>}</header>{bookingId && !events && !alreadyLinked && <p className="rounded-xl border bg-primary/5 p-4 text-sm">Cliquez sur « Créer un album » pour préparer la livraison de la réservation sélectionnée.</p>}<AlbumBrowser key={events ? 'events' : 'delivery'} staff eventsOnly={events} />{form && directory && <AlbumForm directory={directory} event={events} bookingId={bookingId} onClose={() => setForm(false)} />}</div>;
}
