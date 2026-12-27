const PATHS = {
  chat: 'M4 20l1.5-4.5A8 8 0 1 1 8.5 18.5zM9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8c-.9-.4-1.5-1-1.9-1.9l.8-1-1-2z',
  cards: 'M4 6l8-2 3 13-8 2zM14 6l5 1-2 12-3-.5',
  moon: 'M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z',
  menu: 'M4 7h16M4 12h16M4 17h16',
  close: 'M6 6l12 12M18 6L6 18',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  down: 'M5 9l7 7 7-7',
  // admin
  home: 'M4 11l8-7 8 7v9h-5.5v-6h-5v6H4z',
  bookings: 'M4 6h16v14H4zM4 10.5h16M8 3.5V8M16 3.5V8M8 14.5h3',
  page: 'M5 3.5h14v17H5zM5 9h14M8.5 13h7M8.5 16.5h4',
  photos: 'M3.5 5h17v14h-17zM3.5 16.5l5-5 4 4 2.5-2.5 5.5 5M15.5 9.5h.01',
  contact: 'M5.5 4h3.7l1.6 4.6-2.3 1.5c1 2.3 2.7 4 5 5l1.5-2.3 4.6 1.6V18c0 1-.8 1.8-1.8 1.7C10.6 19.2 4.8 13.4 4.2 6c-.1-1.1.4-2 1.3-2z',
  eye: 'M2.5 12C5 7.7 8.4 5.5 12 5.5S19 7.7 21.5 12C19 16.3 15.6 18.5 12 18.5S5 16.3 2.5 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  back: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  up: 'M12 19V5.5M6 11l6-6 6 6',
  lower: 'M12 5v13.5M6 13l6 6 6-6',
  fold: 'M6 9.5l6 6 6-6',
  trash: 'M4.5 7h15M10 4h4M6.5 7l1 13h9l1-13M10.5 11v5M13.5 11v5',
  plus: 'M12 5v14M5 12h14',
  undo: 'M8 5L4 9l4 4M4 9h10a5.5 5.5 0 0 1 0 11H9',
  out: 'M14 4h6v6M20 4l-9 9M18 14v6H4V6h6',
  leave: 'M14 4H5v16h9M10 12h11M17 8l4 4-4 4',
  lock: 'M5.5 11h13v9.5h-13zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 14.5v2.5',
  price: 'M4 4h8l8.5 8.5-8 8L4 12zM8.5 8.5h.01',
  heart: 'M12 20C5 15 3 11 4 8a4 4 0 0 1 8-1 4 4 0 0 1 8 1c1 3-1 7-8 12z',
  play: 'M3 6h18v12H3zM10 9.5l5 2.5-5 2.5z',
  instagram: 'M8 3h8a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5zM16 12a4 4 0 1 0-8 0 4 4 0 0 0 8 0zM17.2 6.8h.01',
  words: 'M5 7V4.5h14V7M12 4.5v15M9 19.5h6',
  ask: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1.9-1.1 1.8M12 16.5h.01',
};
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 24, width = 1.6 }: { name: IconName; size?: number; width?: number }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={PATHS[name]} />
    </svg>
  );
}
