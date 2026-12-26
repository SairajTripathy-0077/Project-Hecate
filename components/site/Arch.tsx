import type { ReactNode } from 'react';
import type { Photo as PhotoData } from '@/lib/content';
import { Art } from './Art';
import { Photo } from './Photo';

/** A photo in the pointed arch with the gold frame. Children are drawn over the photo. */
export function Arch({ photo, at, now, children }: { photo: PhotoData; at: string; now?: boolean; children?: ReactNode }) {
  return (
    <div className="arch">
      <div className="arch-photo"><Photo photo={photo} at={at} now={now} />{children}</div>
      <Art name="arch-frame" className="arch-frame" />
    </div>
  );
}
