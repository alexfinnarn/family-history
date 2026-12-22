const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');

const day = (value: string) => {
  const [year, month, date] = value.split('-');
  return month ? `${MONTHS[+month - 1]}${date ? ` ${+date},` : ''} ${year}` : year;
};

export function when({ from, to, approx }: { from?: string | null; to?: string | null; approx?: boolean }) {
  if (!from) return 'Date unknown';
  const span = to ? `${day(from)} to ${day(to)}` : day(from);
  return approx ? `About ${span}` : span;
}
