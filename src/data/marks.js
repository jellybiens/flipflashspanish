// The badges beside a question that say who is meant.

// ---- Who is being spoken to: four badges, with the same colour and picture everywhere ----
const CH_FACE = '<circle cx="10" cy="10" r="7.6"/><path d="M6.4 11.6c.8 1.9 2.1 2.8 3.6 2.8s2.8-.9 3.6-2.8"/><path d="M7.4 7.6v.9M12.6 7.6v.9"/>';
const CH_TIE = '<circle cx="10" cy="5.4" r="3.1"/><path d="M3.4 18v-1.6c0-3 2.6-4.9 6.6-4.9s6.6 1.9 6.6 4.9V18"/><path d="M10 13.4l-2.5-1.5v3zM10 13.4l2.5-1.5v3z" fill="currentColor"/>';
const CH_ONE = '<circle cx="10" cy="6.2" r="3.4"/><path d="M3.6 17.600c0-3.4 2.7-5.6 6.4-5.600s6.4 2.2 6.4 5.6"/>';
const CH_MANY = '<circle cx="12" cy="6.4" r="2.9"/><path d="M6.2 17c0-3 2.4-5 5.8-5s5.8 2 5.8 5"/><circle cx="4.6" cy="6.2" r="2.1"/><circle cx="19.4" cy="6.2" r="2.1"/><path d="M.9 14.600c.1-2 1.3-3.4 3.2-3.800M23.1 14.600c-.1-2-1.3-3.4-3.2-3.8"/>';
export const CH_MARKS = {
  informal: { icon: CH_FACE, box: '0 0 20 20' },
  formal: { icon: CH_TIE, box: '0 0 20 20' },
  singular: { icon: CH_ONE, box: '0 0 20 20' },
  plural: { icon: CH_MANY, box: '0 0 24 20' },
  auxiliary: { icon: '<path d="M8.300 11.700l3.400-3.400"/><path d="M9 6l2-2a3.500 3.500 0 0 1 5 5l-2 2M11 14l-2 2a3.500 3.500 0 0 1-5-5l2-2"/>', box: '0 0 20 20' }, // a link: it holds on to another verb
  finished: { icon: '<circle cx="10" cy="10" r="7.400"/><path d="M6.600 10.300l2.400 2.400 4.500-5"/>', box: '0 0 20 20' },
};
