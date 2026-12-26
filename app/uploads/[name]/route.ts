import { readPhoto } from '@/lib/site-data';

/** Photos added in the admin. A new photo gets a new name, so browsers may keep each one for good. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const photo = await readPhoto((await params).name);
  if (!photo) return new Response('Not found', { status: 404 });
  return new Response(photo.data, { headers: { 'Content-Type': photo.type, 'Cache-Control': 'public, max-age=31536000, immutable' } });
}
