import { ART } from './drawings';

const BOXES = {
  'star-wheel': '0 0 600 600', 'arch-frame': '0 0 400 560', 'arch-tall': '0 0 400 700', ornament: '0 0 300 28', diya: '0 0 100 90',
  lotus: '0 0 100 58', chakra: '0 0 40 40', 'year-wheel': '0 0 600 600',
};

/** Put this once on a page that uses <Art>. */
export function ArtSheet() {
  return <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true"><defs dangerouslySetInnerHTML={{ __html: ART }} /></svg>;
}

/** A small line drawing. It takes the text colour around it. */
export function Art({ name, className }: { name: keyof typeof BOXES; className?: string }) {
  return <svg className={className} viewBox={BOXES[name]} overflow="visible" aria-hidden="true"><use href={'#art-' + name} /></svg>;
}

/** The picture on a session card, from public/cards */
export function CardArt({ name, className = '', now = false }: { name: string; className?: string; now?: boolean }) {
  return <img className={'card-art ' + className} src={`/cards/${name}.svg`} alt="" width={200} height={300} loading={now ? 'eager' : 'lazy'} decoding="async" />;
}

export function Ornament({ middle = false }: { middle?: boolean }) {
  return <div className={'ornament' + (middle ? ' middle' : '')}><Art name="ornament" /></div>;
}
