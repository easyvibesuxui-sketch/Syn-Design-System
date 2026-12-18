import { StrictMode, useEffect, useRef, useState, type MutableRefObject } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '../../src/styles/tokens.css';
import '../../src/styles/base.css';
import { Button, IconButton, Notification, Segmented, Slider, Tabs, TextField } from '../../src';
import { cx } from '../../src/utils';
import logo from './syniotec-logo.svg';
import './mobile.css';
import { activeCount, chosen, display, EMPTY, FIELDS, machines, NEAREST, NEARBY, TYPES, type Key, type Values } from './data';
import { DatePicker, ListPicker, StatusTiles, TimePicker } from './pickers';
import { Sheet, SheetField, SheetFoot, SheetHeader } from './ui';

/* ------------------------------------------------------------------ modes */

type Mode = 'filters' | 'dropdown' | 'date' | 'time' | 'location' | 'inline';
const MODES: Array<{ id: Mode; label: string; title: string; hint: string; keys: Key[] }> = [
  { id: 'filters', label: 'Filters', title: 'Equipment', hint: 'All filters on one page', keys: [] },
  { id: 'dropdown', label: 'Dropdown', title: 'Dropdown', hint: 'One value, search, several values', keys: ['warehouse', 'branch', 'category'] },
  { id: 'date', label: 'Date picker', title: 'Date picker', hint: 'One day or a period', keys: ['date', 'period'] },
  { id: 'time', label: 'Time picker', title: 'Time picker', hint: 'One time or a window', keys: ['time', 'slot'] },
  { id: 'location', label: 'Location', title: 'Location', hint: 'Place search and a radius', keys: ['location'] },
  { id: 'inline', label: 'On the page', title: 'On the page', hint: 'Few choices: no sheet at all', keys: [] },
];

type Open = null | { kind: 'pick'; k: Key } | { kind: 'filters'; page: Key | null };
const TALL = new Set<string>(['date', 'range']);

/* ------------------------------------------------------------------ phone */

function Phone({ mode, openRef }: { mode: Mode; openRef: MutableRefObject<(o: Open) => void> }) {
  const m = MODES.find((x) => x.id === mode)!;
  const [vals, setVals] = useState<Values>({ ...EMPTY, category: ['exc', 'whl'] });
  const [filters, setFilters] = useState<Values>(EMPTY);
  const [draft, setDraft] = useState<Values>(EMPTY);
  const [open, setOpen] = useState<Open>(null);
  const [anim, setAnim] = useState<'in-right' | 'in-left' | ''>('');
  const [toast, setToast] = useState<string | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const phone = useRef<HTMLDivElement>(null);
  const toastT = useRef<number>();

  const show = (o: Open) => {
    lastFocus.current = document.activeElement as HTMLElement;
    if (o?.kind === 'filters') setDraft(filters);
    setAnim('');
    setOpen(o);
  };
  openRef.current = show;
  const close = () => { setOpen(null); requestAnimationFrame(() => lastFocus.current?.focus({ preventScroll: true })); };
  const say = (t: string) => { setToast(t); window.clearTimeout(toastT.current); toastT.current = window.setTimeout(() => setToast(null), 1800); };
  const push = (k: Key) => { setAnim('in-right'); setOpen({ kind: 'filters', page: k }); };
  const pop = (k?: Key) => {
    setAnim('in-left'); setOpen({ kind: 'filters', page: null });
    requestAnimationFrame(() => phone.current?.querySelector<HTMLElement>(`.m-sheet [data-field="${k ? FIELDS[k].label : ''}"]`)?.focus({ preventScroll: true }));
  };

  useEffect(() => {
    if (mode !== 'filters') return;
    const t = window.setTimeout(() => show({ kind: 'filters', page: null }), 350);
    return () => window.clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const inFilters = open?.kind === 'filters';
  const pageKey: Key | null = open?.kind === 'pick' ? open.k : open?.kind === 'filters' ? open.page : null;
  const titleId = pageKey ? 'm-pick-title' : 'm-filters-title';
  const count = activeCount(filters);
  const cur = inFilters ? draft : vals;

  /** Save one field: inside the filters sheet it goes back to the filters page, on the screen it closes the sheet. */
  const commit = (k: Key, patch: Partial<Values>, wait = 0) => {
    const next = { ...cur, ...patch };
    if (inFilters) { setDraft(next); window.setTimeout(() => pop(k), wait); return; }
    setVals(next);
    window.setTimeout(() => {
      close();
      const shown = k === 'category' ? (next.category.length ? `${next.category.length} selected` : undefined) : display(k, next);
      say(shown ? `${FIELDS[k].label}: ${shown}` : `${FIELDS[k].label} cleared`);
    }, wait);
  };

  const page = (k: Key) => {
    const f = FIELDS[k];
    if (f.kind === 'list') {
      return (
        <ListPicker cfg={f.list!} title={f.title} value={cur[k as 'branch'] as string | undefined} values={cur.category}
          done={inFilters ? 'Done' : 'Apply'}
          onPick={(v) => commit(k, { [k]: v === NEARBY.value ? NEAREST : v }, 140)}
          onApply={(category) => commit('category', { category })} />
      );
    }
    if (f.kind === 'date') return <DatePicker range={false} initial={{ start: cur.date }} onSave={(r) => commit(k, { date: r.start })} />;
    if (f.kind === 'range') return <DatePicker range initial={cur.period} onSave={(period) => commit(k, { period })} />;
    if (f.kind === 'time') return <TimePicker range={false} initial={{ from: cur.time }} onSave={(r) => commit(k, { time: r.from })} />;
    return <TimePicker range initial={cur.slot} onSave={(slot) => commit(k, { slot })} />;
  };

  const field = (k: Key, v: Values, onOpen: () => void, expanded?: boolean) => (
    <SheetField key={k} label={FIELDS[k].label} placeholder={FIELDS[k].placeholder} icon={FIELDS[k].icon} onOpen={onOpen} expanded={expanded}
      {...(k === 'category' ? { values: chosen(v) } : { value: display(k, v) })} />
  );
  /** Library "Slider with inputs" (Slider page 1145:25789): the Syn Slider over the full width, then the input
   *  with the km unit and the same value (type it or drag). One thumb, so one input; 48px ("Default size input") by review. */
  const radius = (v: Values, set: (n: number) => void) => (
    <div className="m-radius">
      <Slider label="Radius" hideLabel value={v.radius} onChange={set} min={5} max={200} step={5} format={(n) => `${n} km`} />
      <TextField label="Radius" size="md" suffix="km" inputMode="numeric" className="m-radius__input" value={String(v.radius)}
        onChange={(e) => { const n = Number(e.target.value.replace(/\D/g, '')); set(Math.min(200, Math.max(0, n))); }}
        onBlur={() => set(Math.min(200, Math.max(5, Math.round(v.radius / 5) * 5)))} />
    </div>
  );

  return (
    <div className="m-phone" ref={phone}>
      <div className="m-status" aria-hidden><span>9:41</span><span>●●● ▮</span></div>
      <header className="m-appbar">
        <IconButton icon="back" label="Back" size="md" className="m-appbar__back" />
        <div className="m-appbar__brand"><img src={logo} alt="syniotec" width={110} height={21} /><span>Rental Asset manager</span></div>
      </header>
      <main className="m-screen">
        <div className="m-screen__head">
          <div>
            <h1 className="m-screen__title">{m.title}</h1>
            <p className="m-screen__hint">{mode === 'filters' ? `${machines(filters)} machines` : m.hint}</p>
          </div>
          {mode === 'filters' && (
            <span className="m-filter">
              {count > 0
                ? <Button variant="primary" size="lg" iconStart="filter" className="m-filter__on" aria-label={`Filters, ${count} active`} aria-haspopup="dialog" onClick={() => show({ kind: 'filters', page: null })}>{count}</Button>
                : <IconButton icon="filter" label="Filters" size="lg" variant="outline" aria-haspopup="dialog" onClick={() => show({ kind: 'filters', page: null })} />}
            </span>
          )}
        </div>
        {m.keys.map((k) => field(k, vals, () => show({ kind: 'pick', k }), pageKey === k && !inFilters))}
        {mode === 'location' && radius(vals, (radius) => setVals({ ...vals, radius }))}
        {mode === 'inline' && (
          <>
            <div className="m-fsec">
              <span className="m-label" id="m-type-h">Handover type</span>
              <Segmented label="Handover type" value={vals.type} onChange={(type) => setVals({ ...vals, type })} options={TYPES.map((o) => ({ value: o.value, label: o.label }))} />
            </div>
            <StatusTiles value={vals.status} onChange={(status) => setVals({ ...vals, status })} />
            <div className="m-fsec"><span className="m-label">Radius</span>{radius(vals, (r) => setVals({ ...vals, radius: r }))}</div>
          </>
        )}
        {mode === 'filters' && (
          <div className="m-applied">
            {count === 0 ? <p className="m-screen__hint">No filters yet. Tap the filter button.</p>
              : (['branch', 'category', 'location', 'period', 'time', 'warehouse'] as Key[]).map((k) => {
                const t = k === 'category' ? (filters.category.length ? chosen(filters).map((o) => o.label).join(', ') : undefined) : display(k, filters);
                return t && <p key={k} className="m-applied__row"><span>{FIELDS[k].label}</span><b>{t}</b></p>;
              })}
          </div>
        )}
      </main>

      <Sheet open={open !== null} grey={inFilters && !pageKey} tall={inFilters || (pageKey !== null && TALL.has(FIELDS[pageKey].kind))} labelledBy={titleId} onClose={close}
        onEscape={() => (inFilters && pageKey ? pop(pageKey) : close())}>
        {open && (
          <section key={`${open.kind}-${pageKey ?? 'main'}`} className={cx('m-view', anim)}>
            {pageKey ? (
              <>
                <SheetHeader id="m-pick-title" title={FIELDS[pageKey].title} onBack={inFilters ? () => pop(pageKey) : undefined} onClose={close} />
                {page(pageKey)}
              </>
            ) : (
              <>
                <SheetHeader id="m-filters-title" title="Filters" onClose={close} />
                <div className="m-sheet__body m-filters" data-autofocus="" tabIndex={-1}>
                  {field('branch', draft, () => push('branch'))}
                  {field('category', draft, () => push('category'))}
                  <div className="m-fsec m-fsec--loc">
                    {field('location', draft, () => push('location'))}
                    {radius(draft, (r) => setDraft({ ...draft, radius: r }))}
                  </div>
                  <StatusTiles value={draft.status} onChange={(status) => setDraft({ ...draft, status })} />
                  {field('warehouse', draft, () => push('warehouse'))}
                  {field('period', draft, () => push('period'))}
                  {field('time', draft, () => push('time'))}
                </div>
                <SheetFoot clear="Clear" clearDisabled={!activeCount(draft)} onClear={() => setDraft(EMPTY)}
                  action="Submit" onAction={() => { setFilters(draft); close(); say(`Showing ${machines(draft)} machines`); }} />
              </>
            )}
          </section>
        )}
      </Sheet>
      {toast && <div className="m-toast" role="status"><Notification tone="success" variant="toast">{toast}</Notification></div>}
    </div>
  );
}

/* ------------------------------------------------------------------ notes */

const NOTES: Record<Mode, { lead: string; cards: Array<[string, string, Open?]> }> = {
  filters: {
    lead: 'შენი RAM Filters გვერდი (1880:5334) ზომა-ზომა: Cultured ფონი 8px თეთრი ჩარჩოთი და 40px კუთხეებით, თეთრი 110px სახელური, Filters → ჯგუფები 24, ჯგუფებს შორის 32, ლეიბლი → ველი 12, თეთრი 48px ველები, ქვემოთ Clear / Submit 48px. მათ ქვემოთ დამატებულია Rental period და Pick-up time. ველზე დაჭერა მეორე ფურცელს არ ხსნის: გვერდი იმავე ფურცელში გადადის, ← ან Esc აბრუნებს.',
    cards: [
      ['Branch', 'სია ძებნით, Suggested (უახლოესი და ბოლოს გამოყენებული), მერე ყველა.', { kind: 'filters', page: 'branch' }],
      ['Category', 'რამდენიმე არჩევანი: ველში პირველი და "+N", გვერდზე Clear / Done · N.', { kind: 'filters', page: 'category' }],
      ['Location + Radius', 'ადგილის ძებნა გვერდზე. რადიუსი ლაიბრერის "Slider with inputs"-ით: Syn Slider მთელ სიგანეზე და ქვემოთ ველი (240 × 48, km) იგივე მნიშვნელობით, ჩაწერაც შეიძლება.', { kind: 'filters', page: 'location' }],
      ['Rental period', 'კალენდარი პერიოდისთვის, იმავე ფურცელში.', { kind: 'filters', page: 'period' }],
      ['Pick-up time', 'საათის ბორბლები, იმავე ფურცელში.', { kind: 'filters', page: 'time' }],
      ['Status', 'ორი ფილა 140 × 96 შენი ილუსტრაციებით (Active / Inactive), ფურცლის გარეშე. არჩეულს Eerie Black ჩარჩო და ✓ აქვს.'],
      ['Warehouse', 'მოკლე სია ძებნის გარეშე: დაჭერა ირჩევს და ბრუნდება.', { kind: 'filters', page: 'warehouse' }],
    ],
  },
  dropdown: {
    lead: 'Dropdown სამი სახით. ველი Syn Select-ის ველია, სია Syn OptionList. ეკრანიდან იხსნება ქვემოდან ფურცელი; ფილტრებში იგივე გვერდი ფურცლის შიგნით.',
    cards: [
      ['ერთი, ძებნის გარეშე', 'Warehouse: ≤ 7 ვარიანტი. დაჭერა ირჩევს და ხურავს, ღილაკი არ სჭირდება.', { kind: 'pick', k: 'warehouse' }],
      ['ერთი, ძებნით', 'Branch: ძებნა ზემოთ, Suggested, მერე ყველა. ვერაფერი იპოვა → Syn-ის "Nothing found".', { kind: 'pick', k: 'branch' }],
      ['რამდენიმე', 'Category: checkbox მარჯვნივ, ქვემოთ Clear და Apply · N. ველში პირველი და "+N" (Type Multiple).', { kind: 'pick', k: 'category' }],
    ],
  },
  date: {
    lead: 'Syn Date Picker Calendar, Airbnb-ის წესით: ზემოთ სწრაფი არჩევანი, თვეები ერთმანეთის ქვეშ (გადაფურცვლა ისრების გარეშე), ქვემოთ Clear / Save. დღე 48px უჯრაში 44px წრე (AAA-სთვის ბიბლიოთეკის 40-ის ნაცვლად), კვირის დღეები Jet-ით (Silver Chalice-ს კონტრასტი არ ჰყოფნის). გასული დღეები გამორთულია.',
    cards: [
      ['ერთი დღე', 'Delivery date: Today / Tomorrow / In a week, ან კალენდარი. ისრებით გადაადგილება, Enter ირჩევს.', { kind: 'pick', k: 'date' }],
      ['პერიოდი', 'Rental period: პირველი დაჭერა დასაწყისია, მეორე დასასრული. Misty Rose ზოლი შუაში, ზემოთ "14 – 18 Dec · 5 days". Save ჩანს დღეების რაოდენობით.', { kind: 'pick', k: 'period' }],
    ],
  },
  time: {
    lead: 'Syn Time Picker-ის ბორბლები: საათი და წუთები (15 წუთის ბიჯით), არჩეული სტრიქონი Misty Rose ზოლში Eerie Black ხაზებით. ზემოთ "Now", ქვემოთ Clear / Save. კლავიატურით ↑ ↓ Home End.',
    cards: [
      ['ერთი დრო', 'Pick-up time: ერთი ბორბლების წყვილი და Now.', { kind: 'pick', k: 'time' }],
      ['დროის ფანჯარა', 'Delivery window: Start და End გვერდიგვერდ (Syn "Time selected Double"). End უნდა იყოს Start-ის შემდეგ, თორემ Save გამორთულია და ჩანს მიზეზი.', { kind: 'pick', k: 'slot' }],
    ],
  },
  location: {
    lead: 'ადგილი Airbnb-ის "Where?"-ის მსგავსად: ძებნა, ზემოთ "Current location" და ბოლოს გამოყენებული, მერე ქალაქები. რადიუსი ფურცელში კი არა, გვერდზეა, Syn Slider-ით.',
    cards: [
      ['Location', 'ძებნა ქალაქით ან მისამართით.', { kind: 'pick', k: 'location' }],
      ['Radius', 'ლაიბრერის Slider (Slider page) 5–200 km, ბიჯი 5, და ქვემოთ ლაიბრერის პატარა ველი km-ით, იგივე მნიშვნელობით.'],
    ],
  },
  inline: {
    lead: 'ამათ ფურცელი არ სჭირდებათ: არჩევანი ცოტაა და ყველა ერთად ჩანს. ფურცელი აქ ზედმეტი დაჭერა იქნებოდა.',
    cards: [
      ['Segmented', '2–4 ვარიანტი, ერთი არჩევანი (Handover type).'],
      ['Status tiles', 'სურათიანი ფილები, რამდენიმე შეიძლება ერთად (RAM "Status buttons").'],
      ['Slider', 'რიცხვი დიაპაზონში (Radius).'],
    ],
  },
};

function Notes({ mode, open }: { mode: Mode; open: (o: Open) => void }) {
  const n = NOTES[mode];
  return (
    <aside className="m-notes" lang="ka">
      <h2>{MODES.find((x) => x.id === mode)!.label}</h2>
      <p className="m-lead">{n.lead}</p>
      {n.cards.map(([title, text, o]) => (
        <div className="m-note" key={title}>
          <h3>{title}</h3>
          <p>{text}</p>
          {o && <Button variant="secondary" size="sm" onClick={() => open(o)}>ტელეფონში ნახვა</Button>}
        </div>
      ))}
      <h2>ერთი წესი ყველგან</h2>
      <ul>
        <li>ეკრანიდან → ქვემოდან ფურცელი.</li>
        <li>ფურცლის შიგნით → არასდროს მეორე ფურცელი; გვერდი იმავე ფურცელში გადადის.</li>
        <li>X არსად. იხურება ქვემოთ გაწევით, ჩაბნელებულზე დაჭერით, Back / Esc-ით ან ქვედა ღილაკით.</li>
        <li>ქვედა ღილაკები ყველგან ერთნაირი: Clear (outline) და მთავარი მოქმედება, 48px, თანაბარი ნახევრები.</li>
        <li>ფილტრების ფურცელი ნაცრისფერია (Cultured, თეთრი ველები). მისგან გახსნილი შემდეგი გვერდი და ყველა picker თეთრზეა.</li>
        <li>Slider ყველგან მხოლოდ ლაიბრერისაა (Slider page: 30px ღილაკი ისრით, 2px ხაზი, Candy Apple ნაწილი). საკუთარი slider არ ვხატავთ.</li>
        <li>კალენდარში წარსული დღეებიც ირჩევა ყველგან (ფილტრი უკან იყურება). კალენდარს ზემოთ Material-ის მსგავსი თავი აქვს (‹ შევრონი, ლაიბრერის "Month/Year" სვიჩერი, შევრონი ›), თვეები კი ქვემოთ სქროლდება; თავი ხილულ თვეს აჩვენებს. სვიჩერი: წლები → თვეები ("Months Large"), იმავე ადგილას.</li>
      </ul>
      <h2>ვის სჭირდება ეს ქცევა</h2>
      <ul>
        <li><b>უკვე აქ:</b> Dropdown (ერთი, ძებნით, რამდენიმე), Location, Date, Date range, Time, Time range.</li>
        <li><b>ჯერ არ არის, მაგრამ სჭირდება:</b> Sort by (ერთი, ძებნის გარეშე), Client / Customer (სერვერზე ძებნა), Construction site / Project, PhoneField-ის ქვეყნის კოდი, Date + time ერთად (ჯერ კალენდარი, მერე ბორბლები იმავე ფურცელში), Month / Year.</li>
        <li><b>ფურცელი არ სჭირდება:</b> Segmented (≤ 4), Switch, Checkbox, Radio (≤ 4), Slider, Quantity stepper, Status tiles.</li>
      </ul>
      <p className="m-small">სათაურებისთვის Syn იყენებს ABC Favorit Expanded-ს. ფაილი რეპოში არ არის, ამიტომ აქ token-ის fallback ჩანს, Montserrat.</p>
    </aside>
  );
}

/* ------------------------------------------------------------------ page */

function App() {
  const [mode, setMode] = useState<Mode>('filters');
  const openRef = useRef<(o: Open) => void>(() => undefined);
  return (
    <div className="syn-root m-page">
      <div className="m-intro">
        <h1>RAM · Filters and pickers</h1>
        <p lang="ka">ყველა ელემენტი ერთ ფილტრების გვერდზე და თითოეული ცალკე. Airbnb-ის ქცევა, Syn-ის კომპონენტები და შრიფტები.</p>
        <div className="m-modes">
          <Tabs label="What to show" size="md" value={mode} onChange={(id) => setMode(id as Mode)} items={MODES.map(({ id, label }) => ({ id, label }))} />
        </div>
      </div>
      <div className="m-stage">
        <Phone key={mode} mode={mode} openRef={openRef} />
        <Notes mode={mode} open={(o) => openRef.current(o)} />
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
