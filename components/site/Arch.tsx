import type { ReactNode } from 'react';
import type { Photo as PhotoData } from '@/lib/content';
import { Art } from './Art';
import { Photo } from './Photo';

/** A photo in the pointed arch with the gold frame. "tall" has room for a whole person. Children are drawn over the photo. */
export function Arch({ photo, at, now, tall, children }: { photo: PhotoData; at: string; now?: boolean; tall?: boolean; children?: ReactNode }) {
  return (
    <div className={tall ? 'arch tall' : 'arch'}>
      <div className="arch-photo"><Photo photo={photo} at={at} now={now} />{children}</div>
      <Art name={tall ? 'arch-tall' : 'arch-frame'} className="arch-frame" />
    </div>
  );
}
