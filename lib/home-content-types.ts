export type HeroContent = {
  kicker: string; location: string; headline_first: string; headline_second: string; headline_emphasis: string; intro: string;
  primary_label: string; primary_url: string; secondary_label: string; secondary_url: string;
  footnote_title: string; footnote_text: string; immersive_kicker: string; immersive_first: string; immersive_second: string;
  hero_image_url: string; immersive_image_url: string; floating_label: string; floating_first: string; floating_second: string;
  floating_link_label: string; floating_link_url: string; side_note_first: string; side_note_second: string;
};

export const DEFAULT_HERO_CONTENT: HeroContent = {
  kicker: 'A MORE PERSONAL DENTAL VISIT', location: 'PWD, RAWALPINDI',
  headline_first: 'Your smile,', headline_second: 'in good', headline_emphasis: 'hands.',
  intro: 'Care starts with listening. We take time to understand your smile, explain the options, and help you feel at ease with what comes next.',
  primary_label: 'Let’s talk about your smile', primary_url: 'https://instagram.com/regaldentalclinicpwd',
  secondary_label: 'EXPLORE TREATMENTS', secondary_url: '#care',
  footnote_title: 'Good care feels personal.', footnote_text: 'Clear answers. Thoughtful next steps.',
  immersive_kicker: '01 / REGAL DENTAL CLINIC · PWD, RAWALPINDI', immersive_first: 'Thoughtful care.', immersive_second: 'Brighter days.',
  hero_image_url: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=1500&q=88',
  immersive_image_url: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=2000&q=90',
  floating_label: 'THE REGAL FEELING', floating_first: 'Take a breath.', floating_second: 'You’re in good hands.',
  floating_link_label: 'See what to expect', floating_link_url: '#approach',
  side_note_first: 'THOUGHTFUL DENTISTRY', side_note_second: 'BRIGHTER DAYS',
};
