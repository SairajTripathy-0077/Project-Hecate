import type { ReactNode } from 'react';
import type { Content, Pair, SectionId } from '@/lib/content';
import { label } from '@/lib/view';
import { Area, Choose, Go, Link, List, Phone, PhotoBox, Text, Toggle, useEditor, Year } from './editor';

// Which boxes each part of the website has in the admin. A new section on the website needs an entry here.

type Item<K extends 'need' | 'feedback' | 'watch' | 'questions'> = Content[K]['items'][number];
const PARAGRAPHS = 'Press Enter to start a new paragraph.';
const Menu = ({ part }: { part: SectionId }) => <Text at={part + '.menu'} label="Name in the menu" help="Leave empty to keep it out of the menu." />;

function Pairs({ part, label: title, add, first, second }: { part: 'facts' | 'year' | 'chakra' | 'moon' | 'steps'; label: string; add: string; first: string; second: string }) {
  return (
    <List<Pair> at={part + '.items'} label={title} add={add} name={(it) => it.a} small={(it) => it.b}>
      {(at) => <><Text at={at + '.a'} label={first} /><Area at={at + '.b'} label={second} /></>}
    </List>
  );
}

function Asks() {
  const { draft } = useEditor();
  const sessions = draft.sessions.map((s): [string, string] => [s.id, label(s, draft.year.year)]);
  return (
    <List<Item<'need'>> at="need.items" label="Questions" add="Add a question" name={(it) => it.q} small={(it) => sessions.find(([id]) => id === it.to)?.[1] ?? 'Choose a session'}>
      {(at) => <><Text at={at + '.q'} label="Question" /><Choose at={at + '.to'} label="Session it leads to" options={sessions} /></>}
    </List>
  );
}

export const EDITORS: Record<Exclude<keyof Content, 'order' | 'sessions' | 'contact'>, () => ReactNode> = {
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
  book: () => <><Text at="book.title" label="Title" /><Area at="book.text" label="Text" /><Go to="contact">Change the WhatsApp number</Go></>,
  footer: () => <Area at="footer.text" label="Text" />,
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
    </>
  );
}
