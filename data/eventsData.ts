export interface ElysiumEventItem {
  id: string;
  number: string;
  title: string;
  description: string;
  date: string;
  time: string;
  venue: string;
  registrationUrl: string;
}

/**
 * Central event archive for Elysium.
 */
export const ELYSIUM_EVENTS: ElysiumEventItem[] = [
  {
    id: 'event-01',
    number: '01',
    title: 'Kabhi Quiz Kabhi Fun',
    description: 'Team up to answer questions on literature and pop culture, solve riddles and spot the wordplay.',
    date: 'Saturday, 16 January',
    time: '3:30 PM',
    venue: 'To be announced.',
    registrationUrl: 'https://forms.gle/sJQj12csXVvPavz27',
  },
  {
    id: 'event-02',
    number: '02',
    title: 'Oye Hoye Kya Scene Hai',
    description: 'Share a story, perform a poem, sing a song or recite a few lines of shayari on stage.',
    date: 'Saturday, 16 January',
    time: '10:30 AM',
    venue: 'To be announced.',
    registrationUrl: 'https://forms.gle/xiL7q5UUqEXti5kr8',
  },
  {
    id: 'event-03',
    number: '03',
    title: 'Sansani',
    description: 'Follow the clues and use your imagination to tell a suspenseful story. What twist will change how the clues fit together?',
    date: 'Friday, 15 January',
    time: '10:30 AM',
    venue: 'To be announced.',
    registrationUrl: 'https://forms.gle/rAyHEsFcakad7EiNA',
  },
  {
    id: 'event-04',
    number: '04',
    title: 'Tales in Texture',
    description: 'Use words and art to tell a story. Explore how different textures can bring a memory or an emotion to life.',
    date: 'Saturday, 16 January',
    time: 'Before lunch',
    venue: 'To be announced.',
    registrationUrl: 'https://forms.gle/2RopaziNSryfW5X3A',
  },
  {
    id: 'event-05',
    number: '05',
    title: 'Sansad Unplugged',
    description: 'Debate current affairs and social issues. Defend your position and respond to arguments from the other side.',
    date: 'Friday, 15 January',
    time: 'Evening',
    venue: 'To be announced.',
    registrationUrl: 'https://forms.gle/qkVnEQASsmeHtjEn8',
  },
  {
    id: 'event-06',
    number: '06',
    title: 'Kahani Shabd Shabd Ki',
    description: 'Start with a single line and turn a surprise prompt into a story before time runs out. Experiment with genre and point of view.',
    date: 'Friday, 15 January',
    time: 'Before lunch',
    venue: 'To be announced.',
    registrationUrl: 'https://forms.gle/AD7UmED7Zx99nmXQ9',
  },
];
