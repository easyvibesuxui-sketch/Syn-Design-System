import { StrictMode, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/montserrat/400.css';
import '@fontsource/montserrat/500.css';
import '@fontsource/montserrat/600.css';
import '../../src/styles/tokens.css';
import '../../src/styles/base.css';
import { Button, Icon, IconButton, Notification, OptionList, Segmented, Tag, TextField, type IconName, type SelectOption } from '../../src';
import { cx } from '../../src/utils';
import logo from './syniotec-logo.svg';
import './mobile.css';

/* ------------------------------------------------------------------ data */

const TYPES: SelectOption[] = [
  { value: 'out', label: 'Hand out', description: 'Equipment leaves the branch', icon: 'check-out' },
  { value: 'in', label: 'Hand in', description: 'Equipment comes back', icon: 'check-in' },
  { value: 'tr', label: 'Transfer', description: 'Move between two branches', icon: 'nav-transportation' },
];
const BRANCH_DATA: Array<[string, string, string, number]> = [
  ['ber', 'Berlin Hauptbahnhof', 'Invalidenstraße 10', 214], ['ham', 'Hamburg Hafen', 'Am Sandtorkai 5', 168],
  ['muc', 'München Nord', 'Ingolstädter Str. 44', 131], ['fra', 'Frankfurt Ost', 'Hanauer Landstr. 120', 97],
  ['kol', 'Köln Süd', 'Bonner Str. 210', 88], ['stu', 'Stuttgart Mitte', 'Heilbronner Str. 7', 76],
  ['lei', 'Leipzig West', 'Merseburger Str. 33', 64], ['dre', 'Dresden Neustadt', 'Hansastraße 2', 51],
  ['han', 'Hannover Messe', 'Messeschnellweg 1', 49], ['nue', 'Nürnberg Hafen', 'Hafenstraße 18', 42],
];
const BRANCHES: SelectOption[] = BRANCH_DATA.map(([value, label, street, n]) => ({ value, label, description: `${street} · ${n} machines`, icon: 'nav-warehouse' }));
/** Airbnb's "Nearby" row: the branch closest to the phone (simulated here). */
const NEARBY: SelectOption = { value: 'near', label: 'Nearest branch', description: 'Use my location', icon: 'gps-location-default' };
const NEAREST = 'muc';
const BRANCH_N = Object.fromEntries(BRANCH_DATA.map(([v, , , n]) => [v, n]));
const EQUIP_DATA: Array<[string, string, string, number, IconName]> = [
  ['exc', 'Excavators', '1.5 – 35 t', 86, 'equipment'], ['whl', 'Wheel loaders', '', 32, 'equipment'], ['dmp', 'Dumpers', '', 41, 'truck'],
  ['rol', 'Rollers', 'Single and tandem', 27, 'equipment'], ['tel', 'Telehandlers', 'Up to 18 m', 19, 'equipment'],
  ['aer', 'Aerial platforms', 'Scissor and boom', 53, 'equipment'], ['gen', 'Generators', '20 – 500 kVA', 64, 'charged'],
  ['cmp', 'Compressors', '', 12, 'maintenance'], ['cra', 'Mini cranes', '', 6, 'equipment'],
];
const EQUIP: SelectOption[] = EQUIP_DATA.map(([value, label, sub, n, icon]) => ({ value, label, description: `${sub ? sub + ' · ' : ''}${n} available`, icon }));
const EQUIP_N = Object.fromEntries(EQUIP_DATA.map(([v, , , n]) => [v, n]));

type Key = 'type' | 'branch' | 'equip';
interface Picker { title: string; label: string; options: SelectOption[]; multiple?: boolean; search?: string; recent?: string[]; section?: string }
const PICKERS: Record<Key, Picker> = {
  type: { title: 'Handover type', label: 'Handover type', options: TYPES },
  branch: { title: 'Which branch?', label: 'Branch', options: BRANCHES, search: 'Search branch or city', recent: ['ber', 'ham'], section: 'All branches' },
  equip: { title: 'What equipment?', label: 'Equipment type', options: EQUIP, multiple: true, search: 'Search type', section: 'All types' },
};

interface State { type: string; branch?: string; equip: string[] }
const EMPTY: State = { type: 'out', branch: undefined, equip: [] };
const labelOf = (k: Key, v?: string) => PICKERS[k].options.find((o) => o.value === v)?.label;
const valueText = (k: Key, s: State) => (k === 'equip' ? (s.equip.length ? s.equip.map((v) => labelOf('equip', v)).join(', ') : undefined) : labelOf(k, s[k]));
const activeCount = (s: State) => (s.branch ? 1 : 0) + (s.equip.length ? 1 : 0) + (s.type !== 'out' ? 1 : 0);
function machines(s: State) {
  let n = s.equip.length ? s.equip.reduce((a, v) => a + EQUIP_N[v], 0) : 340;
  if (s.branch) n = Math.max(1, Math.round((n * BRANCH_N[s.branch]) / 980));
  if (s.type === 'tr') n = Math.round(n * 0.4);
  return n;
}

/* ------------------------------------------------------------------ pieces */

/**
 * The Syn Select field (same classes as <Select>), but it opens a sheet instead of the inline list.
 * With several values the chosen ones sit as Syn chips inside the field; the arrow button opens the sheet.
 */
function SheetField({ label, value, placeholder = 'Choose', onOpen, expanded, hint, chips, onRemove }: {
  label: string; value?: string; placeholder?: string; onOpen: () => void; expanded?: boolean; hint?: string;
  chips?: SelectOption[]; onRemove?: (value: string) => void;
}) {
  const id = useId();
  const hasChips = Boolean(chips?.length);
  return (
    <div className={cx('syn-field', 'syn-select', 'syn-field--lg', 'syn-field--outside', 'syn-field--no-label', (value || hasChips) && 'has-value', hasChips && 'm-field--chips', 'm-field')}>
      <span id={`${id}-l`} className="syn-field__outer-label">{label}</span>
      <div className="syn-select__anchor">
        {hasChips ? (
          // A button cannot hold the chips' remove buttons, so the box is a plain container: a tap on it opens the sheet.
          <div className="syn-field__box syn-select__trigger m-field__chipbox" onClick={onOpen}>
            <span className="m-field__chips">
              {chips!.map((c) => (
                <span key={c.value} onClick={(e) => (e.target as HTMLElement).closest('.syn-tag__remove') && e.stopPropagation()}>
                  <Tag variant="chip" removeLabel={`Remove ${c.label}`} onRemove={() => onRemove?.(c.value)}>{c.label}</Tag>
                </span>
              ))}
            </span>
            <button type="button" className="m-field__open" aria-haspopup="dialog" aria-expanded={expanded}
              aria-labelledby={`${id}-l ${id}-v`} data-field={label} onClick={(e) => { e.stopPropagation(); onOpen(); }}>
              <span id={`${id}-v`} className="syn-visually-hidden">{chips!.map((c) => c.label).join(', ')}</span>
              <Icon name="next" size={20} className="m-field__next" />
            </button>
          </div>
        ) : (
          <button type="button" className="syn-field__box syn-select__trigger" aria-haspopup="dialog" aria-expanded={expanded}
            aria-labelledby={`${id}-l ${id}-v`} data-field={label} onClick={onOpen}>
            <span className="syn-field__stack">
              <span id={`${id}-v`} className={cx('syn-select__value', !value && 'is-placeholder')}>{value ?? placeholder}</span>
            </span>
            <Icon name="next" size={20} className="m-field__next" />
          </button>
        )}
      </div>
      {hint && <p className="m-field__hint">{hint}</p>}
    </div>
  );
}

/** Bottom sheet: one per screen. Scrim, 48px top corners, grab handle, focus kept inside, Escape handled by the owner. */
function Sheet({ open, tall, labelledBy, onClose, onEscape, children }: {
  open: boolean; tall?: boolean; labelledBy: string; onClose: () => void; onEscape: () => void; children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(0);
  const start = useRef<number | null>(null);
  useEffect(() => {
    if (!open) return;
    const id = requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>('[data-autofocus]')?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, [open, labelledBy]);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') { e.preventDefault(); onEscape(); return; }
    if (e.key !== 'Tab' || !ref.current) return;
    const f = [...ref.current.querySelectorAll<HTMLElement>('button:not(:disabled),input,[tabindex="0"]')].filter((el) => el.offsetParent);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  };
  return (
    <>
      <div className={cx('m-scrim', open && 'is-open')} onClick={onClose} aria-hidden />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={labelledBy} hidden={!open} onKeyDown={onKey}
        className={cx('m-sheet', open && 'is-open', tall && 'is-tall')} style={drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : undefined}>
        <div className="m-sheet__grab"
          onPointerDown={(e) => { start.current = e.clientY; (e.target as HTMLElement).setPointerCapture(e.pointerId); }}
          onPointerMove={(e) => start.current !== null && setDrag(Math.max(0, e.clientY - start.current))}
          onPointerUp={() => { start.current = null; if (drag > 110) onClose(); setDrag(0); }}>
          <span />
        </div>
        {children}
      </div>
    </>
  );
}

/** The X shows only on sheets without an Apply / Done / Show button at the bottom; those close with that button, a drag, the scrim or Back. */
function SheetHeader({ id, title, onBack, onClose }: { id: string; title: string; onBack?: () => void; onClose?: () => void }) {
  return (
    <div className="m-sheet__head">
      {onBack && <IconButton icon="back" label="Back to filters" size="md" onClick={onBack} />}
      <h2 id={id} className="m-sheet__title">{title}</h2>
      {onClose && <IconButton icon="close" label="Close" size="md" onClick={onClose} />}
    </div>
  );
}

/** The list page of a sheet: search, "Last used", the Syn OptionList, and Clear / Apply for several values. */
function PickPage({ k, state, onPick, onApply, done }: { k: Key; state: State; onPick: (v: string) => void; onApply: (vals: string[]) => void; done: string }) {
  const p = PICKERS[k];
  const [q, setQ] = useState('');
  const [draft, setDraft] = useState<string[]>(state.equip);
  const query = q.trim().toLowerCase();
  const found = useMemo(() => p.options.filter((o) => !query || `${o.label} ${o.description ?? ''}`.toLowerCase().includes(query)), [p, query]);
  const recent = !query && p.recent ? [...(k === 'branch' ? [NEARBY] : []), ...p.options.filter((o) => p.recent!.includes(o.value))] : [];
  const rest = recent.length ? found.filter((o) => !p.recent!.includes(o.value)) : found;
  const list = (options: SelectOption[], label: string) => (
    <OptionList options={options} label={label} maxHeight={10000} multiple={p.multiple}
      value={k === 'equip' ? undefined : state[k]} onSelect={onPick} values={draft} onValuesChange={setDraft}
      emptyTitle={<><b>Nothing</b> found</>} emptyHint={<>Try <b>another name</b> or city</>} />
  );
  return (
    <>
      {p.search && (
        <div className="m-sheet__search">
          <TextField label={p.search} hideLabel iconStart="search" size="lg" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} data-autofocus="" />
        </div>
      )}
      <div className="m-sheet__body" {...(!p.search ? { 'data-autofocus': '', tabIndex: -1 } : {})}>
        {recent.length > 0 && <><h3 className="m-sec">Suggested</h3>{list(recent, 'Suggested')}</>}
        {(recent.length > 0 || (p.section && !query)) && rest.length > 0 && <h3 className="m-sec">{p.section}</h3>}
        {list(rest, p.title)}
      </div>
      {p.multiple && (
        <div className="m-sheet__foot">
          <Button variant="text" disabled={!draft.length} onClick={() => setDraft([])}>Clear</Button>
          <Button variant="primary" size="lg" onClick={() => onApply(draft)}>{done}{draft.length ? ` · ${draft.length}` : ''}</Button>
        </div>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ phone */

type Open = null | { kind: 'pick'; k: Key } | { kind: 'filters'; page: Key | null };

function Phone({ openRef }: { openRef: React.MutableRefObject<(o: Open) => void> }) {
  const [form, setForm] = useState<State>({ type: 'out', equip: ['exc', 'whl'] });
  const [filters, setFilters] = useState<State>(EMPTY);
  const [draft, setDraft] = useState<State>(EMPTY);
  const [open, setOpen] = useState<Open>(null);
  const [anim, setAnim] = useState<'in-right' | 'in-left' | ''>('');
  const [toast, setToast] = useState<string | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const phone = useRef<HTMLDivElement>(null);

  const show = (o: Open) => {
    lastFocus.current = document.activeElement as HTMLElement;
    if (o?.kind === 'filters') setDraft(filters);
    setAnim('');
    setOpen(o);
  };
  openRef.current = show;
  const close = () => { setOpen(null); requestAnimationFrame(() => lastFocus.current?.focus({ preventScroll: true })); };
  const say = (t: string) => { setToast(t); window.clearTimeout((say as any).t); (say as any).t = window.setTimeout(() => setToast(null), 1800); };
  const push = (k: Key) => { setAnim('in-right'); setOpen({ kind: 'filters', page: k }); };
  const pop = (k?: Key) => {
    setAnim('in-left'); setOpen({ kind: 'filters', page: null });
    requestAnimationFrame(() => phone.current?.querySelector<HTMLElement>(`.m-sheet [data-field="${k ? PICKERS[k].label : ''}"]`)?.focus({ preventScroll: true }));
  };

  const inFilters = open?.kind === 'filters';
  const pageKey: Key | null = open?.kind === 'pick' ? open.k : open?.kind === 'filters' ? open.page : null;
  const count = activeCount(filters);
  const titleId = pageKey ? 'm-pick-title' : 'm-filters-title';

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
            <h1 className="m-screen__title">Start handover</h1>
            <p className="m-screen__hint">Choose what you hand over and where.</p>
          </div>
          <span className="m-filter">
            {count > 0
              ? <Button variant="primary" size="lg" iconStart="filter" className="m-filter__on" aria-label={`Filters, ${count} active`} aria-haspopup="dialog" onClick={() => show({ kind: 'filters', page: null })}>{count}</Button>
              : <IconButton icon="filter" label="Filters" size="lg" variant="outline" aria-haspopup="dialog" onClick={() => show({ kind: 'filters', page: null })} />}
          </span>
        </div>
        <SheetField label="Handover type" value={valueText('type', form)} onOpen={() => show({ kind: 'pick', k: 'type' })} expanded={pageKey === 'type' && !inFilters} />
        <SheetField label="Branch" value={valueText('branch', form)} onOpen={() => show({ kind: 'pick', k: 'branch' })} expanded={pageKey === 'branch' && !inFilters} />
        <SheetField label="Equipment type" chips={EQUIP.filter((o) => form.equip.includes(o.value))}
          onRemove={(v) => setForm({ ...form, equip: form.equip.filter((x) => x !== v) })}
          onOpen={() => show({ kind: 'pick', k: 'equip' })} expanded={pageKey === 'equip' && !inFilters} />
        <Button variant="primary" size="lg" fullWidth onClick={() => say(`Showing ${labelOf('branch', form.branch) ?? 'all branches'}`)}>Show equipment</Button>
      </main>

      <Sheet open={open !== null} tall={inFilters} labelledBy={titleId} onClose={close}
        onEscape={() => (inFilters && pageKey ? pop(pageKey) : close())}>
        {open && (
          <section key={`${open.kind}-${pageKey ?? 'main'}`} className={cx('m-view', anim)}>
            {pageKey ? (
              <>
                <SheetHeader id="m-pick-title" title={PICKERS[pageKey].title} onBack={inFilters ? () => pop(pageKey) : undefined} onClose={PICKERS[pageKey].multiple ? undefined : close} />
                <PickPage
                  k={pageKey}
                  state={inFilters ? draft : form}
                  done={inFilters ? 'Done' : 'Apply'}
                  onPick={(picked) => {
                    const v = picked === NEARBY.value ? NEAREST : picked;
                    if (inFilters) { setDraft({ ...draft, [pageKey]: v }); window.setTimeout(() => pop(pageKey), 140); }
                    else { setForm({ ...form, [pageKey]: v }); window.setTimeout(() => { close(); say(`${labelOf(pageKey, v)} selected`); }, 140); }
                  }}
                  onApply={(vals) => {
                    if (inFilters) { setDraft({ ...draft, equip: vals }); pop('equip'); }
                    else { setForm({ ...form, equip: vals }); close(); say(vals.length ? `${vals.length} types applied` : 'Filter cleared'); }
                  }}
                />
              </>
            ) : (
              <>
                <SheetHeader id="m-filters-title" title="Filters" />
                <div className="m-sheet__body m-filters">
                  <div className="m-fsec">
                    <span className="syn-field__outer-label m-label" id="m-type-h">Handover type</span>
                    <div data-autofocus="" tabIndex={-1} className="m-seg-wrap">
                      <Segmented label="Handover type" value={draft.type} onChange={(v) => setDraft({ ...draft, type: v })}
                        options={TYPES.map((o) => ({ value: o.value, label: o.label }))} />
                    </div>
                  </div>
                  <div className="m-fsec">
                    <SheetField label="Branch" value={valueText('branch', draft)} placeholder="Any branch" onOpen={() => push('branch')} />
                  </div>
                  <div className="m-fsec">
                    <SheetField label="Equipment type" placeholder="Any type" chips={EQUIP.filter((o) => draft.equip.includes(o.value))}
                      onRemove={(v) => setDraft({ ...draft, equip: draft.equip.filter((x) => x !== v) })} onOpen={() => push('equip')} />
                  </div>
                </div>
                <div className="m-sheet__foot">
                  <Button variant="text" disabled={!activeCount(draft)} onClick={() => setDraft(EMPTY)}>Clear all</Button>
                  <Button variant="primary" size="lg" onClick={() => { setFilters(draft); close(); say(`Showing ${machines(draft)} machines`); }}>Show {machines(draft)} machines</Button>
                </div>
              </>
            )}
          </section>
        )}
      </Sheet>
      {toast && <div className="m-toast"><Notification tone="success" variant="toast">{toast}</Notification></div>}
    </div>
  );
}

/* ------------------------------------------------------------------ page */

function Notes({ open }: { open: (o: Open) => void }) {
  const card = (n: string, title: string, text: string, o: Open, btn = 'გახსენი') => (
    <div className="m-note">
      <h3>{n} · {title}</h3>
      <p>{text}</p>
      <Button variant="secondary" size="sm" onClick={() => open(o)}>{btn}</Button>
    </div>
  );
  return (
    <aside className="m-notes" lang="ka">
      <h2>რა არის აქ</h2>
      <p className="m-lead">ყველაფერი Syn ბიბლიოთეკიდანაა: ველი არის Syn Select-ის ველი, სია Syn OptionList, ძებნა TextField, ღილაკები Button და IconButton, ჩიპები Tag, ტიპის გადამრთველი Segmented, შეტყობინება Notification. ფერები, ზომები და შრიფტები tokens.css-დან.</p>
      {card('1', 'ერთი არჩევანი, ძებნის გარეშე', 'Handover type: 3 ვარიანტი, ხატულა და ახსნა. დაჭერა ირჩევს და ხურავს.', { kind: 'pick', k: 'type' })}
      {card('2', 'ერთი არჩევანი, ძებნით', 'Branch: ზემოთ ძებნა, "Last used", მერე ყველა. ვერაფერი იპოვა → Syn-ის "Nothing found".', { kind: 'pick', k: 'branch' })}
      {card('3', 'რამდენიმე არჩევანი', 'Equipment type: Syn-ის checkbox სტრიქონები, ქვემოთ Clear და Apply · N, არჩეული ჩანს ჩიპებად.', { kind: 'pick', k: 'equip' })}
      {card('4', 'Dropdown ფურცლის შიგნით', 'ფილტრებში ველი მეორე ფურცელს არ ხსნის: სია იმავე ფურცელში გადადის, ← აბრუნებს. 3 ვარიანტი პირდაპირ Segmented-ით.', { kind: 'filters', page: null }, 'გახსენი ფილტრები')}
      <h2>წესი</h2>
      <ul>
        <li>ეკრანზე → ქვემოდან ფურცელი.</li>
        <li>ფურცელში → არასდროს ახალი ფურცელი; იმავე ფურცელში გადასვლა, სიმაღლე არ იცვლება.</li>
        <li>Esc / Android Back: შიდა გვერდზე უკან, მთავარზე ხურავს.</li>
      </ul>
      <p className="m-small">სათაურებისთვის Syn იყენებს ABC Favorit Expanded-ს. ფაილი რეპოში არ არის (ფასიანი შრიფტია), ამიტომ აქ token-ის fallback ჩანს, Montserrat. woff2 ფაილებს თუ ატვირთავ, ავტომატურად ჩაჯდება.</p>
    </aside>
  );
}

function App() {
  const openRef = useRef<(o: Open) => void>(() => undefined);
  useEffect(() => {
    const t = window.setTimeout(() => openRef.current({ kind: 'pick', k: 'branch' }), 400);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="syn-root m-page">
      <div className="m-intro">
        <h1>RAM · Dropdown</h1>
        <p lang="ka">Airbnb-ის მსგავსი ქცევა, Syn-ის კომპონენტებით და შრიფტებით.</p>
      </div>
      <div className="m-stage">
        <Phone openRef={openRef} />
        <Notes open={(o) => openRef.current(o)} />
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
