// The four weekly newsletters, one per practice, offered in the newsletter sign-up (footer and Insights page).
// The keys must match NEWSLETTER_LISTS in netlify/lib/brevo.mjs, which maps each one to its Brevo list.
export const NEWSLETTERS = [
  { key: 'moving-money', name: 'Moving Money', practice: 'Payments and digital financial services' },
  { key: 'identity-this-week', name: 'Identity This Week', practice: 'Identity' },
  { key: 'digital-citizen', name: 'Digital Citizen', practice: 'E-government services' },
  { key: 'open-economy', name: 'Open Economy', practice: 'Open Economy' },
];

// "Moving Money", "Moving Money and Open Economy", "Moving Money, Digital Citizen and Open Economy"
export const joinNames = (keys) => {
  const names = NEWSLETTERS.filter((n) => keys.indexOf(n.key) > -1).map((n) => n.name);
  if (names.length < 2) return names.join('');
  return names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1];
};
