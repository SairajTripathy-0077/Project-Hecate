import type { SectionProps } from '../Site';
import { Art, Ornament } from '../Art';
import { GiveFeedback } from '../GiveFeedback';

export function Feedback({ site, bg }: SectionProps) {
  const { feedback, contact, words } = site.c;
  return (
    <section style={{ background: bg }}>
      <div className="wrap">
        <h2 className="title middle">{feedback.title}</h2>
        <Ornament middle />
        <p className="lead middle">{feedback.text}</p>
        <div className="swipe quotes">
          {feedback.items.map((m, i) => (
            <figure key={i} className="quote">
              <figcaption><Art name="lotus" />{m.t}</figcaption>
              <blockquote>{m.q}</blockquote>
              {m.g && <p className="quote-english">{words.english} {m.g}</p>}
            </figure>
          ))}
        </div>
        <p className="feedback-note middle">{feedback.note} {contact.instagram && <a href={contact.instagram}>{contact.instagramName}</a>}</p>
        <GiveFeedback words={feedback} />
      </div>
    </section>
  );
}
