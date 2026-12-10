/**
 * Uz Cache Components generateStaticParams mora vratiti barem jedan parametar.
 * Kad u bazi još nema sadržaja, vraćamo rezervirani slug koji stranica
 * pretvara u 404 – sve ostale adrese renderiraju se pri prvom posjetu.
 */
export const EMPTY_SLUG = "__nema__";

export function slugParams(slugs: (string | null | undefined)[]) {
  const list = slugs.filter((s): s is string => !!s);
  return (list.length ? list : [EMPTY_SLUG]).map((slug) => ({ slug }));
}
