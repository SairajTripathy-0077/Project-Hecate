import { useState, type ReactNode } from 'react';
import type { Content, Page, Pair, SectionId } from '@/lib/content';
import type { Message } from '@/lib/feedback';
import { label } from '@/lib/view';
import { Address, Area, Choose, Go, Link, List, Phone, PhotoBox, Several, Sure, Text, Toggle, useEditor, Year } from './editor';

// Which boxes each part of the website has in the admin. A new section on the website needs an entry here.

type Item<K extends 'need' | 'feedback' | 'watch' | 'questions'> = Content[K]['items'][number];
const PARAGRAPHS = 'Press Enter to start a new paragraph.';
const Menu = ({ part }: { part: SectionId }) => <Text at={part + '.menu'} label="Name in the menu" help="Leave empty to keep it out of the menu." />;

function Pairs({ part, label: title, add, first, second }: { part: 'facts' | 'year' | 'chakra' | 'moon' | 'steps' | 'privacy'; label: string; add: string; first: string; second: string }) {
  return (
    <List<Pair> at={part + '.items'} label={title} add={add} name={(it) => it.a} small={(it) => it.b}>
      {(at) => <><Text at={at + '.a'} label={first} /><Area at={at + '.b'} label={second} /></>}
    </List>
  );
}

/** Every session with its full name, for a box that chooses from them */
function useSessions() {
  const { draft } = useEditor();
  return draft.sessions.map((s): [string, string] => [s.id, label(s, draft)]);
}

function Asks() {
  const sessions = useSessions();
  return (
    <List<Item<'need'>> at="need.items" label="Questions" add="Add a question" name={(it) => it.q} small={(it) => sessions.find(([id]) => id === it.to)?.[1] ?? 'Choose a session'}>
      {(at) => <><Text at={at + '.q'} label="Question" /><Choose at={at + '.to'} label="Session it leads to" options={sessions} /></>}
    </List>
  );
}

/** Feedback that a visitor wrote on the website. Nobody else sees it until it is added here. */
function Visitor({ message: m }: { message: Message }) {
  const { change, openItem, say, removeMessage } = useEditor();
  const [sure, setSure] = useState(false);
  const add = () => {
    openItem('');
    change((c) => ({ ...c, feedback: { ...c.feedback, items: [{ id: m.id, t: m.name, q: m.words, g: '' }, ...c.feedback.items] } }));
    say('Added to the messages. Press Update website to show it.');
  };
  return (
    <article className="a-req">
      <h3 className="a-name">{m.name}</h3>
      <p className="a-req-more">“{m.words}”</p>
      {sure ? <Sure ask="Delete this feedback for good?" yes={() => removeMessage(m.id)} no={() => setSure(false)} />
        : <div className="a-req-acts"><button type="button" className="a-btn" onClick={add}>Add to the website</button><button type="button" className="a-btn2" onClick={() => setSure(true)}>Delete</button></div>}
    </article>
  );
}

function FromVisitors() {
  const { messages } = useEditor();
  if (!messages.length) return null;
  return <section><h2 className="a-h2 a-visitors">New from visitors</h2>{messages.map((m) => <Visitor key={m.id} message={m} />)}</section>;
}

function ServicePages() {
  const sessions = useSessions();
  return (
    <>
      <p className="a-help">Each service has a page of its own, so that people can find it on Google. Prices come from the price list.</p>
      <List<Page> at="pages" label="Service pages" add="Add a page" name={(it) => it.name || 'New page'} small={(it) => (it.on ? '/' + it.id : 'Hidden from the website')}>
        {(at) => (
          <>
            <Toggle at={at + '.on'} label="Show on the website" />
            <Text at={at + '.name'} label="Name" help="Shown in the list at the bottom of the website." />
            <Address at={at + '.id'} label="Address" hint="love-reading" help="The end of the web address. Keep it once the page is online, because Google and shared links use it." />
            <Text at={at + '.title'} label="Title" help="Also the title on Google. Up to about 50 letters fit there." />
            <Area at={at + '.text'} label="Text on Google" help="One or two sentences, up to about 155 letters." />
            <Text at={at + '.hindi'} label="Hindi line" />
            <Area at={at + '.about'} label="Text" help={PARAGRAPHS} />
            <Area at={at + '.asks'} label="Questions people bring" help="One question on each line." />
            <Several at={at + '.with'} label="Sessions on this page" options={sessions} />
            <PhotoBox at={at + '.photo'} label="Photo" />
          </>
        )}
      </List>
    </>
  );
}

const FORM: Record<keyof Content['form'], string> = {
  name: 'Name', phone: 'Phone', session: 'Session', choose: 'Before a session is chosen', missing: 'When no session was chosen', birth: 'Birth details', birthHint: 'Example of birth details',
  date: 'Date', time: 'Time', lang: 'Language', langs: 'Languages to choose from, with commas', note: 'Question', adult: 'Age', button: 'Button', privacy: 'Line about privacy',
  ready: 'When the message is ready', open: 'Button that opens WhatsApp', first: 'First line of the WhatsApp message',
};
const WORDS: Record<keyof Content['words'], string> = {
  chat: 'WhatsApp button', services: 'Services button, on phones', now: 'Button to book now', book: 'Button on tarot cards and yearly plans', bookThis: 'Button under a session',
  good: 'Before what a session is good for', ready: 'Before what to keep ready', noPrice: 'When a session has no price', swipe: 'Under the tarot cards, on phones',
  english: 'Before feedback in English', views: 'After the number of views', reel: 'On an Instagram reel', privacy: 'Link to the privacy page',
  tarot: 'Tarot sessions', year: 'Yearly prediction, after the year', read: 'Group: readings', chart: 'Group: charts', heal: 'Group: healing', care: 'Group: counselling', pets: 'Group: pets',
  all: 'Filter: all sessions', healTab: 'Filter: healing', careTab: 'Filter: counselling',
  prices: 'Service pages: title above the prices', asks: 'Service pages: title above the questions', ask: 'Service pages: WhatsApp button', more: 'Above the list of service pages',
  lostTitle: 'Page not found: title', lostText: 'Page not found: text', lostButton: 'Page not found: button',
};

/** Many small texts of one kind */
function Words<K extends 'form' | 'words'>({ part, names }: { part: K; names: Record<keyof Content[K], string> }) {
  return (
    <>
      <p className="a-help">A box left empty gets its first words back.</p>
      {Object.entries<string>(names).map(([key, name]) => <Text key={key} at={`${part}.${key}`} label={name} />)}
    </>
  );
}

export const EDITORS: Record<Exclude<keyof Content, 'order' | 'sessions' | 'contact' | 'form'>, () => ReactNode> = {
  site: () => <><Text at="site.short" label="Name in the top bar" /><Text at="site.book" label="Booking button" /></>,
  hero: () => (
    <>
      <Text at="hero.title" label="Title" />
      <Text at="hero.by" label="Line under the title" />
      <Text at="hero.hindi" label="Hindi line" />
      <Area at="hero.text" label="Text" />
      <Text at="hero.button" label="Button" />
      <Text at="hero.note" label="Words before the lowest price" help="The price itself follows your price list." />
      <PhotoBox at="hero.photo" label="Photo" />
    </>
  ),
  facts: () => <Pairs part="facts" label="Facts" add="Add a fact" first="Large words" second="Small words" />,
  need: () => <><Asks /><Text at="need.title" label="Title" /><Area at="need.text" label="Text" /><Menu part="need" /></>,
  year: () => (
    <>
      <Year />
      <Text at="year.title" label="Title" />
      <Area at="year.text" label="Text" />
      <Go to="sessions">Change the prices</Go>
      <Pairs part="year" label="What it covers" add="Add a line" first="Bold words" second="Text" />
      <Menu part="year" />
    </>
  ),
  tarot: () => (
    <>
      <Text at="tarot.title" label="Title" />
      <Area at="tarot.text" label="Text" help={PARAGRAPHS} />
      <PhotoBox at="tarot.photo" label="Photo" />
      <Go to="sessions">Change tarot sessions and prices</Go>
      <Menu part="tarot" />
    </>
  ),
  svc: () => <><Text at="svc.title" label="Title" /><Go to="sessions">Change sessions and prices</Go><Menu part="svc" /></>,
  care: () => (
    <>
      <Text at="care.title" label="Title" />
      <Area at="care.text" label="Text" help={PARAGRAPHS} />
      <PhotoBox at="care.photo" label="Photo" />
      <Go to="sessions">Change counselling sessions and prices</Go>
      <Area at="care.note" label="Where to get help in an emergency" help="Please keep this line. It is there for someone who is not safe. Visitors can press the number to call it." />
      <Menu part="care" />
    </>
  ),
  akashic: () => (
    <>
      <Text at="akashic.title" label="Title" />
      <Area at="akashic.text" label="Text" help={PARAGRAPHS} />
      <Text at="akashic.button" label="Button" />
      <PhotoBox at="akashic.photo" label="Photo" />
      <Go to="session" id="akashic">Change the price</Go>
      <Menu part="akashic" />
    </>
  ),
  chakra: () => (
    <>
      <Text at="chakra.title" label="Title" />
      <Area at="chakra.text" label="Text" help={PARAGRAPHS} />
      <Text at="chakra.button" label="Button" />
      <PhotoBox at="chakra.photo" label="Photo" />
      <Toggle at="chakra.dots" label="Draw the seven chakras on the photo" />
      <Go to="session" id="meditation">Change the price</Go>
      <Pairs part="chakra" label="The chakras" add="Add a line" first="Name" second="Meaning" />
      <Menu part="chakra" />
    </>
  ),
  feedback: () => (
    <>
      <FromVisitors />
      <List<Item<'feedback'>> at="feedback.items" label="Messages" add="Add feedback" newestFirst name={(it) => it.t || 'New feedback'} small={(it) => it.q}>
        {(at) => (
          <>
            <Text at={at + '.t'} label="Heading" hint="Tarot reading" />
            <Area at={at + '.q'} label="Message" help="Copy the client’s own words. Leave out names and private details." />
            <Area at={at + '.g'} label="In English (optional)" />
          </>
        )}
      </List>
      <Text at="feedback.title" label="Title" />
      <Area at="feedback.text" label="Text" />
      <Text at="feedback.note" label="Note under the messages" />
      <h2 className="a-h2">Form for visitors</h2>
      <Text at="feedback.give" label="Button that opens the form" />
      <Text at="feedback.giveName" label="Name" />
      <Text at="feedback.giveText" label="Message" />
      <Text at="feedback.giveNote" label="Line about showing it" />
      <Text at="feedback.giveButton" label="Button that sends it" />
      <Text at="feedback.giveThanks" label="After it was sent" />
      <Text at="feedback.giveFailed" label="When it could not be sent" />
      <Menu part="feedback" />
    </>
  ),
  moon: () => (
    <>
      <Text at="moon.title" label="Title" />
      <Area at="moon.text" label="Text" help={PARAGRAPHS} />
      <PhotoBox at="moon.photo" label="Photo" />
      <Pairs part="moon" label="What it covers" add="Add a line" first="Bold words" second="Text" />
      <Text at="moon.button" label="Button" />
      <Go to="session" id="moon">Change the price</Go>
      <Menu part="moon" />
    </>
  ),
  about: () => (
    <>
      <Text at="about.title" label="Title" />
      <Area at="about.text" label="Text" help={PARAGRAPHS} />
      <PhotoBox at="about.photo1" label="Large photo" />
      <PhotoBox at="about.photo2" label="Left photo" />
      <PhotoBox at="about.photo3" label="Right photo" />
      <Go to="contact">Change social links</Go>
      <Menu part="about" />
    </>
  ),
  watch: () => (
    <>
      <List<Item<'watch'>> at="watch.items" label="Videos" add="Add a video" newestFirst name={(it) => it.t || 'New video'} small={(it) => it.s}>
        {(at) => (
          <>
            <Link at={at + '.url'} label="YouTube link" hint="https://www.youtube.com/watch?v=" />
            <Text at={at + '.t'} label="Title" />
            <Text at={at + '.s'} label="Line under the title" />
            <Text at={at + '.len'} label="Length" hint="10:37" />
            <Text at={at + '.views'} label="Views" hint="78K" />
          </>
        )}
      </List>
      <Text at="watch.title" label="Title" />
      <Area at="watch.text" label="Text" />
      <Text at="watch.facts" label="Channel numbers" help="Leave empty to hide this line." />
      <Text at="watch.button" label="Button" />
      <List<Content['watch']['reels'][number]> at="watch.reels" label="Instagram reels" add="Add a reel" newestFirst name={(it) => it.t || 'New reel'} small={(it) => it.s}>
        {(at) => (
          <>
            <Link at={at + '.url'} label="Instagram link" hint="https://www.instagram.com/reel/" />
            <Text at={at + '.t'} label="Title" />
            <Text at={at + '.s'} label="Line under the title" />
            <Text at={at + '.tag'} label="Small label" hint="Viral on Instagram" help="Leave empty for no label." />
          </>
        )}
      </List>
      <Text at="watch.reelsTitle" label="Title above the reels" />
      <Text at="watch.reelsButton" label="Button under the reels" />
      <Menu part="watch" />
    </>
  ),
  pets: () => (
    <>
      <Text at="pets.title" label="Title" />
      <Area at="pets.text" label="Text" />
      <Text at="pets.button" label="Button" />
      <PhotoBox at="pets.photo1" label="Left photo" />
      <PhotoBox at="pets.photo2" label="Middle photo" />
      <PhotoBox at="pets.photo3" label="Right photo" />
      <PhotoBox at="pets.photo4" label="Lower photo" />
      <Go to="session" id="pet">Change the price</Go>
      <Menu part="pets" />
    </>
  ),
  steps: () => <><Pairs part="steps" label="Steps" add="Add a step" first="Step" second="What happens" /><Text at="steps.title" label="Title" /><Menu part="steps" /></>,
  questions: () => (
    <>
      <List<Item<'questions'>> at="questions.items" label="Questions" add="Add a question" name={(it) => it.q || 'New question'} small={(it) => it.a}>
        {(at) => <><Text at={at + '.q'} label="Question" /><Area at={at + '.a'} label="Answer" /></>}
      </List>
      <Text at="questions.title" label="Title" />
      <Menu part="questions" />
    </>
  ),
  book: () => (
    <>
      <Text at="book.title" label="Title" />
      <Area at="book.text" label="Text" />
      <Go to="contact">Change the WhatsApp number</Go>
      <Menu part="book" />
      <h2 className="a-h2">Words in the form</h2>
      <Words part="form" names={FORM} />
    </>
  ),
  footer: () => <><Area at="footer.text" label="Text" /><Go to="section" id="pages">Change the service pages</Go></>,
  words: () => <Words part="words" names={WORDS} />,
  pages: ServicePages,
  privacy: () => <><Text at="privacy.title" label="Title" /><Pairs part="privacy" label="Text" add="Add a part" first="Title" second="Text" /></>,
  seo: () => (
    <>
      <p className="a-help">This is what Google and a shared link show for the main page. Google can take a few days or weeks to show a change.</p>
      <Text at="seo.title" label="Title on Google" help="Up to about 60 letters fit." />
      <Area at="seo.text" label="Text on Google" help="One or two sentences, up to about 155 letters." />
      <Area at="seo.keywords" label="Search words" help="With commas between them. Google does not use this list, some smaller search engines do. The words in your pages count the most." />
      <Go to="section" id="pages">Change the service pages</Go>
    </>
  ),
};

export function Contact() {
  return (
    <>
      <Phone at="contact.whatsapp" label="WhatsApp number" help="Country code first, numbers only. All booking messages come here." />
      <Text at="contact.hello" label="Message a visitor starts with" />
      <Link at="contact.instagram" label="Instagram link" /><Text at="contact.instagramName" label="Instagram name" />
      <Link at="contact.youtube" label="YouTube link" /><Text at="contact.youtubeName" label="YouTube name" />
      <Link at="contact.page" label="Facebook page link" /><Text at="contact.pageName" label="Facebook page name" />
      <Link at="contact.facebook" label="Facebook profile link" /><Text at="contact.facebookName" label="Facebook profile name" />
    </>
  );
}

export function Photos() {
  return (
    <>
      <PhotoBox at="hero.photo" label="Top of the page" />
      <PhotoBox at="tarot.photo" label="Tarot reading" />
      <PhotoBox at="care.photo" label="Counselling and self-love" />
      <PhotoBox at="akashic.photo" label="Akashic records" />
      <PhotoBox at="chakra.photo" label="Seven chakras" />
      <PhotoBox at="moon.photo" label="Full moon and new moon" />
      <PhotoBox at="about.photo1" label="About Ritashu, large" />
      <PhotoBox at="about.photo2" label="About Ritashu, left" />
      <PhotoBox at="about.photo3" label="About Ritashu, right" />
      <PhotoBox at="pets.photo1" label="Pets, left" />
      <PhotoBox at="pets.photo2" label="Pets, middle" />
      <PhotoBox at="pets.photo3" label="Pets, right" />
      <PhotoBox at="pets.photo4" label="Pets, lower" />
      <Go to="section" id="pages">Photos on the service pages</Go>
    </>
  );
}
