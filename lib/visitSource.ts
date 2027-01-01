const companies = new Map([
  ['empathy-technologies', 'Empathy Technologies'],
  ['culvion-ai', 'Culvion AI'],
  ['beetloop', 'Beetloop'],
  ['innovativz-campus', 'Innovativz Campus'],
  ['graphura', 'Graphura'],
  ['genai-labs', 'GenAI Labs'],
  ['tranzmeo', 'Tranzmeo'],
  ['davine-technologies', 'Davine Technologies'],
  ['guruvai-sciences', 'Guruvai Sciences'],
  ['contrails-ai', 'Contrails AI']
]);

export function visitSource(value: unknown) {
  if (typeof value !== 'string') return 'untagged';
  const slug = value.toLowerCase();
  return slug.length <= 48 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) ? slug : 'untagged';
}

export function sourceLabel(slug: string) {
  if (slug === 'untagged') return 'Untagged link';
  return companies.get(slug) ?? slug;
}
