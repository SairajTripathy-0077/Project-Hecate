/** A phone photo is far larger than the website needs. This makes it at most 1200 px and removes hidden data such as the location. */
export async function shrink(file: File): Promise<Blob> {
  let pic: ImageBitmap;
  try {
    pic = await createImageBitmap(file);
  } catch {
    throw Object.assign(new Error('Not a photo this browser can open'), { name: 'NotAPhoto' });
  }
  const k = Math.min(1, 1200 / Math.max(pic.width, pic.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(pic.width * k);
  canvas.height = Math.round(pic.height * k);
  canvas.getContext('2d')!.drawImage(pic, 0, 0, canvas.width, canvas.height);
  const make = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.82));
  // WebP is about a third smaller. Safari cannot make it and answers with another type, so it gets JPEG.
  const webp = await make('image/webp');
  const blob = webp?.type === 'image/webp' ? webp : await make('image/jpeg');
  if (!blob) throw new Error('No picture came out');
  return blob;
}
