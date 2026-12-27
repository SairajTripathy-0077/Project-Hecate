import type { SectionProps } from '../Site';
import { Ornament } from '../Art';
import { Photo } from '../Photo';

export function Pets({ site, choose }: SectionProps) {
  const { pets } = site.c;
  return (
    <section className="pets">
      <div className="wrap split">
        <div className="half">
          <h2 className="title center">{pets.title}</h2>
          <Ornament />
          <p className="lead">{pets.text}</p>
          {site.pet && (
            <>
              <p className="pets-name">{site.pet.name}</p>
              <p className="pets-price">{site.pet.price}</p>
              <a className="btn" href="#s-book" onClick={() => choose(site.pet.id)}>{pets.button}</a>
            </>
          )}
        </div>
        <div className="ovals">
          <div className="oval"><Photo photo={pets.photo1} at="pets.photo1" /></div>
          <div className="oval"><Photo photo={pets.photo2} at="pets.photo2" /></div>
          <div className="oval"><Photo photo={pets.photo3} at="pets.photo3" /></div>
          <div className="oval"><Photo photo={pets.photo4} at="pets.photo4" /></div>
        </div>
      </div>
    </section>
  );
}
