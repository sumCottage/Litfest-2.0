export interface ElysiumEventItem {
  id: string;
  number: string;
  title: string;
  description: [string, string, string];
  date: string;
  time: string;
  venue: string;
  rules: string;
  registrationLabel?: string;
  registrationUrl?: string;
}

/**
 * Central event archive for Elysium.
 */
export const ELYSIUM_EVENTS: ElysiumEventItem[] = [
  {
    id: 'event-01',
    number: '01',
    title: 'Kabhi Quiz Kabhi Fun',
    description: [
      'A fast, chaotic quiz full of literature, pop culture,',
      'and trick questions. Play in teams, think on your feet,',
      'and expect the unexpected.',
    ],
    date: 'To be announced.',
    time: 'To be announced.',
    venue: 'To be announced.',
    rules: 'To be announced.',
  },
  {
    id: 'event-02',
    number: '02',
    title: 'Unfiltered — Open Mic',
    description: [
      'Poetry, shayari, singing, and storytelling on an open stage',
      'with a witty panel, live dares, and self-rating twists.',
      'Raw, real, and completely unscripted.',
    ],
    date: 'To be announced.',
    time: 'To be announced.',
    venue: 'To be announced.',
    rules: 'To be announced.',
  },
  {
    id: 'event-03',
    number: '03',
    title: 'Sansad Unplugged — Open Debate',
    description: [
      'A high-energy open-floor debate with a surprise motion,',
      'two fiery camps, and rapid crossfire.',
      'Attack the argument, never the person.',
    ],
    date: 'To be announced.',
    time: 'To be announced.',
    venue: 'To be announced.',
    rules: 'To be announced.',
  },
  {
    id: 'event-04',
    number: '04',
    title: 'Plot Twist — Story Writing',
    description: [
      'Everyone starts with the same opening line, then the genre',
      'changes mid-way. A timed writing challenge where',
      'your story can flip in a second.',
    ],
    date: 'To be announced.',
    time: 'To be announced.',
    venue: 'To be announced.',
    rules: 'To be announced.',
  },
  {
    id: 'event-05',
    number: '05',
    title: 'Murder Mystery',
    description: [
      'A live whodunit with suspects, clues, and interrogations.',
      'Follow the trail, question everyone,',
      'and solve the case before time runs out.',
    ],
    date: 'To be announced.',
    time: 'To be announced.',
    venue: 'To be announced.',
    rules: 'To be announced.',
  },
  {
    id: 'event-06',
    number: '06',
    title: 'Literary Cosplay & Character Parade',
    description: [
      'Walk the runway as your favourite character from books,',
      'mythology, or graphic novels.',
      'One iconic quote, one unforgettable entrance.',
    ],
    date: 'To be announced.',
    time: 'To be announced.',
    venue: 'To be announced.',
    rules: 'To be announced.',
  },
];
