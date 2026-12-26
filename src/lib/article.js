// The sections of an article: each heading and subheading with the id its "On this page" link points to. Used by
// PortableText.astro (the ids) and src/pages/insights/[slug].astro (the links), so the two always agree.
const textOf = (block) => (block.children || []).map((s) => s.text || '').join('').trim();
const slugify = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function sectionsOf(body = []) {
  const taken = new Set();
  return body.flatMap((block) => {
    if (block._type !== 'block' || !['h2', 'h3'].includes(block.style) || !textOf(block)) return [];
    const base = slugify(textOf(block)) || 'section';
    let id = base;
    for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
    taken.add(id);
    return [{ block, id, text: textOf(block), level: block.style === 'h2' ? 2 : 3 }];
  });
}
