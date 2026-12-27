/** Facts for search engines (see lib/seo.ts). Visitors do not see them. */
export const SearchData = ({ data }: { data: object }) => (
  // "<" is written as a code, so that no text from the admin can end the script
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />
);
