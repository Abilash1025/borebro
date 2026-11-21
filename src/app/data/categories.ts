export interface Category {
  slug: string;
  name: string;
  tagline: string;
  accent: string;
  icon: string;
}

export const CATEGORIES: Category[] = [
  { slug: 'pointless-fun', name: 'Pointless fun', tagline: 'Useless but addictive', accent: '#FF4D6D', icon: 'spark' },
  { slug: 'mini-games', name: 'Mini games', tagline: 'Bite-sized browser chaos', accent: '#00D4FF', icon: 'game' },
  { slug: 'oddly-satisfying', name: 'Oddly satisfying', tagline: 'Loops and fidgets that soothe', accent: '#B8F200', icon: 'blob' },
  { slug: 'visual-toys', name: 'Visual toys', tagline: 'Poke the screen, watch it react', accent: '#7B5CFF', icon: 'eye' },
  { slug: 'rage-room', name: 'Rage room', tagline: 'Break things, feel better', accent: '#FF4D6D', icon: 'smash' },
  { slug: 'psych-tests', name: 'Psych tests', tagline: 'Personality with zero science', accent: '#FFE566', icon: 'brain' },
  { slug: 'just-cats', name: 'Just cats', tagline: 'What the internet was made for', accent: '#FF4D6D', icon: 'cat' },
  { slug: 'blank-canvas', name: 'Blank canvas', tagline: 'Draw anything, nobody grades', accent: '#00D4FF', icon: 'brush' },
  { slug: 'tough-calls', name: 'Tough calls', tagline: 'Dilemmas, verdicts, hot takes', accent: '#7B5CFF', icon: 'scale' },
  { slug: 'curious-facts', name: 'Curious facts', tagline: 'Weird truths, zero homework', accent: '#B8F200', icon: 'fact' },
  { slug: 'emoji-fun', name: 'Emoji fun', tagline: 'Face soup for your screen', accent: '#FFE566', icon: 'emoji' },
  { slug: 'audio-toys', name: 'Audio toys', tagline: 'Tap. Beep. Regret.', accent: '#00D4FF', icon: 'sound' },
  { slug: 'sims', name: 'Sims', tagline: 'Tiny lives, big feelings', accent: '#7B5CFF', icon: 'pet' },
  { slug: 'useful-tools', name: 'Useful tools', tagline: 'Actually helpful desk utilities', accent: '#141414', icon: 'tool' },
];
