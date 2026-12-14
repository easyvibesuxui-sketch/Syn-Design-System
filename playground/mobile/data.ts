import type { IconName, SelectOption } from '../../src';

/* ------------------------------------------------------------------ lists */

const BRANCH_DATA: Array<[string, string, string, number]> = [
  ['ber', 'Berlin Hauptbahnhof', 'Invalidenstraße 10', 214], ['ham', 'Hamburg Hafen', 'Am Sandtorkai 5', 168],
  ['muc', 'München Nord', 'Ingolstädter Str. 44', 131], ['fra', 'Frankfurt Ost', 'Hanauer Landstr. 120', 97],
  ['kol', 'Köln Süd', 'Bonner Str. 210', 88], ['stu', 'Stuttgart Mitte', 'Heilbronner Str. 7', 76],
  ['lei', 'Leipzig West', 'Merseburger Str. 33', 64], ['dre', 'Dresden Neustadt', 'Hansastraße 2', 51],
  ['han', 'Hannover Messe', 'Messeschnellweg 1', 49], ['nue', 'Nürnberg Hafen', 'Hafenstraße 18', 42],
];
export const BRANCHES: SelectOption[] = BRANCH_DATA.map(([value, label, street, n]) => ({ value, label, description: `${street} · ${n} machines`, icon: 'nav-warehouse' }));
export const BRANCH_N = Object.fromEntries(BRANCH_DATA.map(([v, , , n]) => [v, n]));
/** Airbnb's "Nearby" row: the branch closest to the phone (simulated here). */
export const NEARBY: SelectOption = { value: 'near', label: 'Nearest branch', description: 'Use my location', icon: 'gps-location-default' };
export const NEAREST = 'muc';

const CAT_DATA: Array<[string, string, string, number, IconName]> = [
  ['exc', 'Excavators', '1.5 – 35 t', 86, 'equipment'], ['whl', 'Wheel loaders', '', 32, 'equipment'], ['dmp', 'Dumpers', '', 41, 'truck'],
  ['rol', 'Rollers', 'Single and tandem', 27, 'equipment'], ['tel', 'Telehandlers', 'Up to 18 m', 19, 'equipment'],
  ['aer', 'Aerial platforms', 'Scissor and boom', 53, 'equipment'], ['gen', 'Generators', '20 – 500 kVA', 64, 'charged'],
  ['cmp', 'Compressors', '', 12, 'maintenance'], ['cra', 'Mini cranes', '', 6, 'equipment'],
];
export const CATEGORIES: SelectOption[] = CAT_DATA.map(([value, label, sub, n, icon]) => ({ value, label, description: `${sub ? sub + ' · ' : ''}${n} available`, icon }));
export const CAT_N = Object.fromEntries(CAT_DATA.map(([v, , , n]) => [v, n]));

export const WAREHOUSES: SelectOption[] = [
  { value: 'w1', label: 'Main yard', description: 'Berlin · Hall A', icon: 'bmti-warehouyse' },
  { value: 'w2', label: 'Workshop', description: 'Berlin · Hall C', icon: 'werkstatt' },
  { value: 'w3', label: 'North depot', description: 'Hamburg', icon: 'bmti-warehouyse' },
  { value: 'w4', label: 'South depot', description: 'München', icon: 'bmti-warehouyse' },
];

export const HERE: SelectOption = { value: 'here', label: 'Current location', description: 'Use my location', icon: 'gps-location-default' };
const CITY_DATA: Array<[string, string, string]> = [
  ['berlin', 'Berlin', 'Germany'], ['hamburg', 'Hamburg', 'Germany'], ['munich', 'München', 'Bavaria, Germany'],
  ['frankfurt', 'Frankfurt am Main', 'Hesse, Germany'], ['cologne', 'Köln', 'North Rhine-Westphalia, Germany'],
  ['stuttgart', 'Stuttgart', 'Baden-Württemberg, Germany'], ['dusseldorf', 'Düsseldorf', 'North Rhine-Westphalia, Germany'],
  ['leipzig', 'Leipzig', 'Saxony, Germany'], ['dresden', 'Dresden', 'Saxony, Germany'], ['bremen', 'Bremen', 'Germany'],
  ['hannover', 'Hannover', 'Lower Saxony, Germany'], ['nuremberg', 'Nürnberg', 'Bavaria, Germany'],
];
export const PLACES: SelectOption[] = CITY_DATA.map(([value, label, description]) => ({ value, label, description, icon: 'pin' }));

export const STATUSES: Array<{ value: string; label: string; hint: string; icon: IconName }> = [
  { value: 'active', label: 'Active', hint: 'Ready to rent', icon: 'status-approved' },
  { value: 'inactive', label: 'Inactive', hint: 'Out of service', icon: 'cant-work' },
];

export const TYPES: SelectOption[] = [
  { value: 'out', label: 'Hand out' }, { value: 'in', label: 'Hand in' }, { value: 'tr', label: 'Transfer' },
];

/* ------------------------------------------------------------------ values */

export interface DRange { start?: string; end?: string }
export interface TRange { from?: string; to?: string }
export interface Values {
  branch?: string; category: string[]; warehouse?: string; location?: string; radius: number;
  period: DRange; date?: string; time?: string; slot: TRange; status: string[]; type: string;
}
export const EMPTY: Values = { category: [], radius: 25, period: {}, slot: {}, status: [], type: 'out' };

/* ------------------------------------------------------------------ fields */

export type Key = 'branch' | 'category' | 'warehouse' | 'location' | 'period' | 'date' | 'time' | 'slot';
export type Kind = 'list' | 'date' | 'range' | 'time' | 'trange';
export interface ListCfg { options: SelectOption[]; multiple?: boolean; search?: string; recent?: string[]; suggested?: SelectOption; section?: string; empty?: string }
export interface Field { label: string; title: string; kind: Kind; placeholder: string; icon: IconName | null; list?: ListCfg }

export const FIELDS: Record<Key, Field> = {
  branch: { label: 'Branch', title: 'Which branch?', kind: 'list', placeholder: 'Any branch', icon: 'chevron-down',
    list: { options: BRANCHES, search: 'Search branch or city', recent: ['ber', 'ham'], suggested: NEARBY, section: 'All branches', empty: 'another name or city' } },
  category: { label: 'Category', title: 'What equipment?', kind: 'list', placeholder: 'Any category', icon: 'chevron-down',
    list: { options: CATEGORIES, multiple: true, search: 'Search category', section: 'All categories', empty: 'another name' } },
  warehouse: { label: 'Warehouse', title: 'Which warehouse?', kind: 'list', placeholder: 'Any warehouse', icon: 'chevron-down', list: { options: WAREHOUSES } },
  location: { label: 'Location', title: 'Where?', kind: 'list', placeholder: 'City or address', icon: null,
    list: { options: PLACES, search: 'Search city or address', suggested: HERE, recent: ['berlin'], section: 'Cities', empty: 'another city or address' } },
  period: { label: 'Rental period', title: 'When?', kind: 'range', placeholder: 'Any dates', icon: 'calendar' },
  date: { label: 'Delivery date', title: 'Delivery date', kind: 'date', placeholder: 'Choose a date', icon: 'calendar' },
  time: { label: 'Pick-up time', title: 'Pick-up time', kind: 'time', placeholder: 'Any time', icon: 'time' },
  slot: { label: 'Delivery window', title: 'Delivery window', kind: 'trange', placeholder: 'Any time', icon: 'time' },
};

/* ------------------------------------------------------------------ dates and times */

const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parse = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };
export const daysBetween = (a: string, b: string) => Math.round((parse(b).getTime() - parse(a).getTime()) / 864e5) + 1;

const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', o);
const dayMonth = fmt({ day: 'numeric', month: 'short' });
export const fmtDay = (s: string) => fmt({ weekday: 'short', day: 'numeric', month: 'short' }).format(parse(s));
export const fmtLong = (d: Date) => fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(d);
export const fmtMonth = (d: Date) => fmt({ month: 'long', year: 'numeric' }).format(d);
export function fmtRange(r: DRange) {
  if (!r.start) return undefined;
  if (!r.end) return `${dayMonth.format(parse(r.start))} – …`;
  const a = parse(r.start); const b = parse(r.end);
  return a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
    ? `${a.getDate()} – ${dayMonth.format(b)}` : `${dayMonth.format(a)} – ${dayMonth.format(b)}`;
}
export const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
export function fmtDuration(from: string, to: string) {
  const d = toMin(to) - toMin(from); const h = Math.floor(d / 60); const m = d % 60;
  return h && m ? `${h} h ${m} min` : h ? `${h} h` : `${m} min`;
}
/** The next quarter hour from now, as "HH:MM". */
export function nextQuarter() {
  const d = new Date(); let m = Math.ceil((d.getHours() * 60 + d.getMinutes()) / 15) * 15; m %= 24 * 60;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}
export const HOURS = Array.from({ length: 24 }, (_, i) => pad(i));
export const MINUTES = ['00', '15', '30', '45'];

/* ------------------------------------------------------------------ display */

const labelIn = (o: SelectOption[], v?: string) => o.find((x) => x.value === v)?.label;
export function display(k: Key, v: Values): string | undefined {
  switch (k) {
    case 'branch': return labelIn(BRANCHES, v.branch);
    case 'warehouse': return labelIn(WAREHOUSES, v.warehouse);
    case 'location': return v.location === HERE.value ? HERE.label : labelIn(PLACES, v.location);
    case 'period': return fmtRange(v.period);
    case 'date': return v.date ? fmtDay(v.date) : undefined;
    case 'time': return v.time;
    case 'slot': return v.slot.from && v.slot.to ? `${v.slot.from} – ${v.slot.to}` : undefined;
    default: return undefined;
  }
}
export const chosen = (v: Values) => CATEGORIES.filter((o) => v.category.includes(o.value));

export function activeCount(v: Values) {
  return [v.branch, v.category.length, v.warehouse, v.location, v.period.start, v.time, v.status.length].filter(Boolean).length;
}
export function machines(v: Values) {
  let n = v.category.length ? v.category.reduce((a, c) => a + CAT_N[c], 0) : 340;
  if (v.branch) n = Math.max(1, Math.round((n * BRANCH_N[v.branch]) / 980));
  if (v.location) n = Math.max(1, Math.round(n * Math.min(1, v.radius / 120)));
  if (v.status.length === 1) n = Math.round(n * (v.status[0] === 'active' ? 0.8 : 0.2));
  if (v.warehouse) n = Math.max(1, Math.round(n * 0.3));
  if (v.period.start) n = Math.max(1, Math.round(n * 0.7));
  return n;
}
