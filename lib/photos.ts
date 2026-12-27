/**
 * Where the browser gets a photo from. In the content a photo keeps the website's own address (/photos/… or /uploads/…).
 * Visitors get the same file from Cloudinary ("fl_original": without it Cloudinary converts the photo once more, which makes
 * it hardly smaller and sometimes worse). A photo Cloudinary does not have yet is picked up by it from the live website the
 * first time someone looks at it, so a photo added in the admin needs no extra step.
 * Practice mode shows the files on this computer. An empty CLOUD switches Cloudinary off.
 */
const CLOUD = 'rc3ovz2x';

export function photoLink(src: string, cloud = process.env.NODE_ENV === 'production' ? CLOUD : ''): string {
  return cloud && /^\/(photos|uploads)\//.test(src) ? `https://res.cloudinary.com/${cloud}/image/upload/fl_original/ritashu-website${src}` : src;
}
