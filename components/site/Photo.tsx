'use client';
import type { Photo as PhotoData } from '@/lib/content';
import { photoLink } from '@/lib/photos';

/** A photo from the content. "at" is its place in the content, so the admin can point to it. */
export function Photo({ photo, at, now = false }: { photo: PhotoData; at: string; now?: boolean }) {
  // when Cloudinary cannot send a photo, the website's own copy takes its place
  const useOwnCopy = (img: HTMLImageElement) => { if (img.getAttribute('src') !== photo.src) img.src = photo.src; };
  return (
    <img
      className="photo"
      data-pic={at}
      src={photoLink(photo.src)}
      alt={photo.alt}
      style={{ objectPosition: `50% ${photo.y}%` }}
      loading={now ? 'eager' : 'lazy'}
      fetchPriority={now ? 'high' : undefined}
      decoding="async"
      ref={(img) => { if (img?.complete && !img.naturalWidth) useOwnCopy(img); }} // it failed before the page was ready
      onError={(e) => useOwnCopy(e.currentTarget)}
    />
  );
}
