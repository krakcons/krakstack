export const normalizeDocsSearch = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();

export const matchesDocsSearch = (query: string) => {
  const terms = normalizeDocsSearch(query.trim().slice(0, 200)).split(/\s+/);
  return (searchText: string) =>
    terms.every((term) => searchText.includes(term));
};

export const rankDocsSearch = <A extends { title: string; text: string }>(
  entries: readonly A[],
  query: string,
) => {
  const normalized = normalizeDocsSearch(query.trim().slice(0, 200));
  if (!normalized) return [];
  const matches = matchesDocsSearch(query);
  const rank = ({ title }: A) =>
    title.startsWith(normalized) ? 2 : title.includes(normalized) ? 1 : 0;
  return entries
    .filter(({ text }) => matches(text))
    .sort((a, b) => rank(b) - rank(a))
    .slice(0, 30);
};
