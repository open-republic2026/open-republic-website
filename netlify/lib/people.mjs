// Looks up a person's name and email from their web address (slug). Reads Sanity when it is connected,
// otherwise the seed file. The browser only ever sends the slug, never an address, so the form cannot be
// used to send mail anywhere else.
import seed from '../../src/data/seed/people.json' with { type: 'json' };

export async function findPerson(slug) {
  if (!slug || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const env = process.env;
  const projectId = env.PUBLIC_SANITY_PROJECT_ID || env.SANITY_PROJECT_ID;
  const dataset = env.PUBLIC_SANITY_DATASET || env.SANITY_DATASET || 'production';
  if (projectId) {
    const q = '*[_type == "person" && slug.current == $slug && !(_id in path("drafts.**"))][0]{ name, title, email }';
    const url = `https://${projectId}.api.sanity.io/v2025-01-01/data/query/${dataset}?query=${encodeURIComponent(q)}&%24slug=${encodeURIComponent(JSON.stringify(slug))}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Sanity lookup failed: ' + res.status);
    const { result } = await res.json();
    return result || null;
  }
  const p = seed.find((x) => x.slug === slug);
  return p ? { name: p.name, title: p.title, email: p.email } : null;
}
