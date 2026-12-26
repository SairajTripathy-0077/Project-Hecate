import { connection } from 'next/server';
import { contentForVisitors } from '@/lib/site-data';
import { ArtSheet } from '@/components/site/Art';
import { Site } from '@/components/site/Site';
import { EmailLinks } from '@/components/EmailLinks';

export default async function Home() {
  await connection(); // read at every visit, so a change in the admin shows at once
  const content = await contentForVisitors();
  return (
    <>
      <EmailLinks />
      <Site content={content} />
      <ArtSheet />
    </>
  );
}
