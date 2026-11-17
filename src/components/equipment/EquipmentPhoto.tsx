import { Camera, ImageOff } from 'lucide-react';
import { usePrivateFile } from '@/lib/equipment';

export default function EquipmentPhoto({ path, alt, className = '', onClick }: { path?: string | null; alt: string; className?: string; onClick?: () => void }) {
  const query = usePrivateFile(path);
  const content = query.data ? <img src={query.data} alt={alt} className="h-full w-full object-cover" loading="lazy" /> : <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-muted text-muted-foreground">{query.isError ? <ImageOff size={26} strokeWidth={1.3} /> : <Camera size={30} strokeWidth={1.3} />}<span className="text-[10px]">{query.isError ? 'Photo indisponible' : path ? 'Chargement…' : 'Photo à ajouter'}</span></div>;
  return onClick ? <button type="button" onClick={onClick} aria-label={'Agrandir : ' + alt} className={'overflow-hidden rounded-xl ' + className}>{content}</button> : <div className={'overflow-hidden rounded-xl ' + className}>{content}</div>;
}
