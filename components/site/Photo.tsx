import type { Photo as PhotoData } from '@/lib/content';

/** A photo from the content. "at" is its place in the content, so the admin can point to it. */
export function Photo({ photo, at, now = false }: { photo: PhotoData; at: string; now?: boolean }) {
  return (
    <img
      className="photo"
      data-pic={at}
      src={photo.src}
      alt={photo.alt}
      style={{ objectPosition: `50% ${photo.y}%` }}
      loading={now ? 'eager' : 'lazy'}
      fetchPriority={now ? 'high' : undefined}
      decoding="async"
    />
  );
}
