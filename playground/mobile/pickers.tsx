import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Button, Icon, OptionList, TextField, type SelectOption } from '../../src';
import { cx } from '../../src/utils';
import {
  addDays, daysBetween, fmtDuration, fmtLong, fmtMonth, fmtRange, HOURS, iso, MINUTES, nextQuarter, parse, STATUSES, toMin, today,
  type DRange, type ListCfg, type TRange,
} from './data';
import { SheetFoot } from './ui';
import activeArt from './status-active.svg';
import inactiveArt from './status-inactive.svg';

const ART: Record<string, string> = { active: activeArt, inactive: inactiveArt };

/* ------------------------------------------------------------------ list (dropdown) */

/** The list page of a sheet: search, "Suggested", the Syn OptionList, and Clear / Apply for several values. */
export function ListPicker({ cfg, title, value, values = [], done, onPick, onApply }: {
  cfg: ListCfg; title: string; value?: string; values?: string[]; done: string; onPick: (v: string) => void; onApply: (vals: string[]) => void;
}) {
  const [q, setQ] = useState('');
  const [draft, setDraft] = useState<string[]>(values);
  const query = q.trim().toLowerCase();
  const found = useMemo(() => cfg.options.filter((o) => !query || `${o.label} ${o.description ?? ''}`.toLowerCase().includes(query)), [cfg, query]);
  const recent = !query && (cfg.recent || cfg.suggested)
    ? [...(cfg.suggested ? [cfg.suggested] : []), ...cfg.options.filter((o) => cfg.recent?.includes(o.value))] : [];
  const rest = recent.length ? found.filter((o) => !cfg.recent?.includes(o.value)) : found;
  const list = (options: SelectOption[], label: string) => (
    <OptionList options={options} label={label} maxHeight={10000} multiple={cfg.multiple}
      value={cfg.multiple ? undefined : value} onSelect={onPick} values={draft} onValuesChange={setDraft}
      emptyTitle={<><b>Nothing</b> found</>} emptyHint={<>Try <b>{cfg.empty ?? 'another name'}</b></>} />
  );
  return (
    <>
      {cfg.search && (
        <div className="m-sheet__search">
          <TextField label={cfg.search} hideLabel iconStart="search" size="md" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} data-autofocus="" />
        </div>
      )}
      <div className="m-sheet__body" {...(!cfg.search ? { 'data-autofocus': '', tabIndex: -1 } : {})}>
        {recent.length > 0 && <><h3 className="m-sec">Suggested</h3>{list(recent, 'Suggested')}</>}
        {(recent.length > 0 || (cfg.section && !query)) && rest.length > 0 && <h3 className="m-sec">{cfg.section}</h3>}
        {list(rest, title)}
      </div>
      {cfg.multiple && (
        <SheetFoot clear="Clear" clearDisabled={!draft.length} onClear={() => setDraft([])}
          action={`${done}${draft.length ? ` · ${draft.length}` : ''}`} onAction={() => onApply(draft)} />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ date */

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/**
 * Syn "Date Picker Calendar" in a sheet, Airbnb style: quick picks on top, then the months one under another
 * (scroll, no arrows). 48px day cells with a 44px circle; the chosen day is an Eerie Black circle, a period is a
 * Misty Rose band; today has a Candy Apple ring. Past days can be chosen too (filters look back).
 * Each month title is the library "Month/Year" switcher: it opens the year grid, then the month grid
 * (Syn "Months Large"), in the same sheet, and the list jumps to that month. Clear / Save at the bottom.
 */
export function DatePicker({ range, initial, onSave }: { range: boolean; initial: DRange; onSave: (r: DRange) => void }) {
  const t0 = today();
  const first = new Date(t0.getFullYear(), t0.getMonth(), 1);
  const from = initial.start ? parse(initial.start) : first;
  const [anchor, setAnchor] = useState(new Date(from.getFullYear(), from.getMonth(), 1));
  const months = Array.from({ length: 12 }, (_, i) => new Date(anchor.getFullYear(), anchor.getMonth() + i, 1));
  const [sel, setSel] = useState<DRange>(initial);
  const [view, setView] = useState<YmView>('days');
  const [ym, setYm] = useState({ y: anchor.getFullYear(), m: anchor.getMonth() });
  const jumped = useRef(false);
  const body = useRef<HTMLDivElement>(null);
  const sumId = useId();

  useEffect(() => {
    if (view !== 'days') return;
    const top = body.current?.querySelector<HTMLElement>('.m-cal__month');
    if (jumped.current || initial.start) top?.scrollIntoView({ block: 'start' });
    if (jumped.current) top?.querySelector<HTMLElement>('.m-cal__title')?.focus({ preventScroll: true });
    jumped.current = false;
  }, [view, anchor]); // eslint-disable-line react-hooks/exhaustive-deps

  const openSwitch = (m: Date) => { setYm({ y: m.getFullYear(), m: m.getMonth() }); setView('years'); };
  const jump = (y: number, m: number) => { jumped.current = true; setAnchor(new Date(y, m, 1)); setView('days'); };

  const pick = (d: string) => {
    if (!range) return setSel({ start: d });
    if (!sel.start || sel.end || d < sel.start) return setSel({ start: d });
    setSel({ start: sel.start, end: d });
  };
  const quick: Array<{ label: string; r: DRange }> = range
    ? [
      { label: '7 days', r: { start: iso(t0), end: iso(addDays(t0, 6)) } },
      { label: 'This week', r: { start: iso(t0), end: iso(addDays(t0, (7 - ((t0.getDay() + 6) % 7)) - 1)) } },
      { label: '30 days', r: { start: iso(t0), end: iso(addDays(t0, 29)) } },
    ]
    : [
      { label: 'Today', r: { start: iso(t0) } },
      { label: 'Tomorrow', r: { start: iso(addDays(t0, 1)) } },
      { label: 'In a week', r: { start: iso(addDays(t0, 7)) } },
    ];
  const summary = range
    ? sel.start && sel.end ? `${fmtRange(sel)} · ${daysBetween(sel.start, sel.end)} days` : sel.start ? 'Now choose the last day' : 'Choose the first day'
    : sel.start ? fmtLong(parse(sel.start)) : 'Choose a day';
  const ready = range ? Boolean(sel.start && sel.end) : Boolean(sel.start);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const cur = (e.target as HTMLElement).dataset.d;
    if (!step || !cur) return;
    e.preventDefault();
    const next = body.current?.querySelector<HTMLButtonElement>(`[data-d="${iso(addDays(parse(cur), step))}"]:not(:disabled)`);
    next?.focus();
  };

  if (view !== 'days') {
    return (
      <>
        <div className="m-sheet__body m-cal" ref={body}>
          <MonthYear view={view} y={ym.y} m={ym.m} onYear={(y) => { setYm({ y, m: ym.m }); setView('months'); }}
            onYears={() => setView('years')} onMonth={(m) => jump(ym.y, m)} onBack={() => setView('days')} />
        </div>
        <SheetFoot clear="Clear" clearDisabled={!sel.start} onClear={() => setSel({})}
          action={range && ready ? `Save · ${daysBetween(sel.start!, sel.end!)} days` : 'Save'} actionDisabled={!ready && !initial.start}
          onAction={() => onSave(sel)} />
      </>
    );
  }

  return (
    <>
      <div className="m-sheet__body m-cal" ref={body} onKeyDown={onKey}>
        <div className="m-quick" role="group" aria-label="Quick picks">
          {quick.map((q) => {
            const on = q.r.start === sel.start && q.r.end === sel.end;
            return <Button key={q.label} variant={on ? 'primary' : 'secondary'} size="md" aria-pressed={on} onClick={() => setSel(q.r)}>{q.label}</Button>;
          })}
        </div>
        <p id={sumId} className="m-sum" aria-live="polite">{summary}</p>
        <div className="m-cal__wd" aria-hidden>{WEEKDAYS.map((w) => <span key={w}>{w}</span>)}</div>
        {months.map((m) => {
          const lead = (m.getDay() + 6) % 7;
          const len = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
          return (
            <section key={iso(m)} className="m-cal__month" aria-label={fmtMonth(m)}>
              <h3 className="m-cal__head">
                <button type="button" className="m-cal__title" aria-haspopup="true" aria-label={`${fmtMonth(m)}, choose month and year`}
                  onClick={() => openSwitch(m)}>
                  {fmtMonth(m)}<Icon name="chevron-down" size={16} />
                </button>
              </h3>
              <div className="m-cal__grid">
                {Array.from({ length: lead }, (_, i) => <span key={`x${i}`} />)}
                {Array.from({ length: len }, (_, i) => {
                  const day = new Date(m.getFullYear(), m.getMonth(), i + 1);
                  const d = iso(day);
                  const isStart = d === sel.start; const isEnd = d === sel.end;
                  const inside = Boolean(sel.start && sel.end && d > sel.start && d < sel.end);
                  const band = Boolean(sel.start && sel.end && sel.start !== sel.end);
                  return (
                    <div key={d} className={cx('m-cal__cell', inside && 'is-in', band && isStart && 'is-start', band && isEnd && 'is-end')}>
                      <button type="button" className={cx('m-cal__day', d === iso(t0) && 'is-today')} data-d={d}
                        aria-pressed={isStart || isEnd} aria-label={`${fmtLong(day)}${d === iso(t0) ? ', today' : ''}`}
                        tabIndex={d === (sel.start ?? iso(t0)) ? 0 : -1}
                        {...(d === (sel.start ?? iso(t0)) ? { 'data-autofocus': '' } : {})}
                        onClick={() => pick(d)}>
                        {band && isEnd && <Icon name="chevron-left" size={10} className="m-cal__chev" />}
                        {i + 1}
                        {band && isStart && <Icon name="chevron-right" size={10} className="m-cal__chev" />}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
      <SheetFoot clear="Clear" clearDisabled={!sel.start} onClear={() => setSel({})}
        action={range && ready ? `Save · ${daysBetween(sel.start!, sel.end!)} days` : 'Save'} actionDisabled={!ready && !initial.start}
        onAction={() => onSave(sel)} />
    </>
  );
}

type YmView = 'days' | 'years' | 'months';
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MIN_YEAR = 1950;

/**
 * Syn "Months Large": the month/year switcher of the calendar, Material style. Years come ten to a page with
 * the last year of the page before and the first of the next in Silver Chalice; then the 12 months of that
 * year. 3 columns, 64px cells; the chosen one is Cultured with a 1px Candy Apple line and Candy Apple text.
 * Arrows page by ten years (years) or by one year (months). Arrow keys move in the grid; Escape goes back.
 */
function MonthYear({ view, y, m, onYear, onYears, onMonth, onBack }: {
  view: Exclude<YmView, 'days'>; y: number; m: number;
  onYear: (y: number) => void; onYears: () => void; onMonth: (m: number) => void; onBack: () => void;
}) {
  const maxYear = today().getFullYear() + 10;
  const [dec, setDec] = useState(Math.floor(y / 10) * 10);
  const grid = useRef<HTMLDivElement>(null);
  const years = view === 'years';
  useEffect(() => { grid.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.focus(); }, [view]);

  const cells = years
    ? Array.from({ length: 12 }, (_, i) => dec - 1 + i).map((v, i) => ({
      key: v, text: String(v), label: String(v), on: v === y, out: i === 0 || i === 11, off: v < MIN_YEAR || v > maxYear, act: () => onYear(v),
    }))
    : MONTHS.map((t, i) => ({ key: i, text: t, label: `${MONTHS_LONG[i]} ${y}`, on: i === m, out: false, off: false, act: () => onMonth(i) }));

  const tab = (cells.find((c) => c.on && !c.off) ?? cells.find((c) => !c.off && !c.out))?.key;
  const page = (dir: number) => (years ? setDec(dec + dir * 10) : onYear(y + dir));
  const canPrev = years ? dec - 1 > MIN_YEAR : y > MIN_YEAR;
  const canNext = years ? dec + 10 < maxYear : y < maxYear;

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return years ? onBack() : onYears(); }
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key];
    if (!step) return;
    const all = Array.from(grid.current?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []);
    const i = all.indexOf(e.target as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    all[Math.min(all.length - 1, Math.max(0, i + step))]?.focus();
  };

  return (
    <div className="m-ym" onKeyDown={onKey}>
      <div className="m-ym__head">
        <button type="button" className="m-ym__nav" aria-label={years ? 'Earlier years' : 'Previous year'} disabled={!canPrev} onClick={() => page(-1)}>
          <Icon name="chevron-left" size={24} />
        </button>
        {years
          ? <p className="m-ym__label" aria-live="polite">{dec} – {dec + 9}</p>
          : <button type="button" className="m-ym__label" aria-label={`${y}, choose another year`} onClick={onYears}>{y}<Icon name="chevron-down" size={16} /></button>}
        <button type="button" className="m-ym__nav" aria-label={years ? 'Later years' : 'Next year'} disabled={!canNext} onClick={() => page(1)}>
          <Icon name="chevron-right" size={24} />
        </button>
      </div>
      <div className="m-ym__grid" ref={grid} role="group" aria-label={years ? 'Choose a year' : `Choose a month of ${y}`}>
        {cells.map((c) => (
          <button key={c.key} type="button" className={cx('m-ym__cell', c.out && 'is-out')} aria-pressed={c.on} aria-label={c.label}
            disabled={c.off} tabIndex={c.key === tab ? 0 : -1} onClick={c.act}>{c.text}</button>
        ))}
      </div>
      <Button variant="secondary" size="md" className="m-ym__back" onClick={onBack}>Back to days</Button>
    </div>
  );
}

/* ------------------------------------------------------------------ time */

const ROW = 48;

/** One wheel of Syn "Time select": a listbox that scrolls and snaps; the row in the middle band is the value. */
function Wheel({ label, items, value, onChange, autofocus }: { label: string; items: string[]; value: string; onChange: (v: string) => void; autofocus?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  const idle = useRef<number>();
  const idx = Math.max(0, items.indexOf(value));
  const first = useRef(true);
  useEffect(() => {
    const el = ref.current;
    if (el && Math.round(el.scrollTop / ROW) !== idx) el.scrollTo({ top: idx * ROW, behavior: first.current ? 'auto' : 'smooth' });
    first.current = false;
  }, [idx]);
  const onScroll = () => {
    window.clearTimeout(idle.current);
    idle.current = window.setTimeout(() => {
      const i = Math.min(items.length - 1, Math.max(0, Math.round((ref.current?.scrollTop ?? 0) / ROW)));
      if (items[i] !== value) onChange(items[i]);
    }, 90);
  };
  const onKey = (e: KeyboardEvent) => {
    const n = { ArrowUp: idx - 1, ArrowDown: idx + 1, Home: 0, End: items.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault();
    onChange(items[(n + items.length) % items.length]);
  };
  return (
    <div ref={ref} className="m-wheel" role="listbox" aria-label={label} tabIndex={0} aria-activedescendant={`${id}-${idx}`}
      onScroll={onScroll} onKeyDown={onKey} {...(autofocus ? { 'data-autofocus': '' } : {})}>
      <div className="m-wheel__pad" aria-hidden />
      {items.map((v, i) => (
        <div key={v} id={`${id}-${i}`} role="option" aria-selected={i === idx} className={cx('m-wheel__item', i === idx && 'is-on')} onClick={() => onChange(v)}>{v}</div>
      ))}
      <div className="m-wheel__pad" aria-hidden />
    </div>
  );
}

function TimeGroup({ label, value, onChange, autofocus }: { label: string; value: string; onChange: (v: string) => void; autofocus?: boolean }) {
  const [h, m] = value.split(':');
  return (
    <div className="m-time__group" role="group" aria-label={label}>
      {label !== 'Time' && <span className="m-time__label" aria-hidden>{label}</span>}
      <div className="m-time__wheels">
        <span className="m-time__band" aria-hidden />
        <Wheel label={`${label}, hours`} items={HOURS} value={h} onChange={(x) => onChange(`${x}:${m}`)} autofocus={autofocus} />
        <span className="m-time__colon" aria-hidden>:</span>
        <Wheel label={`${label}, minutes`} items={MINUTES} value={MINUTES.includes(m) ? m : '00'} onChange={(x) => onChange(`${h}:${x}`)} />
      </div>
    </div>
  );
}

/**
 * Syn "Time Picker" wheels in a sheet: hours and minutes (15-minute steps), the chosen row in the Misty Rose band
 * with Eerie Black lines, "Now" above, Clear / Save below. The period type shows Start and End side by side
 * (Syn "Time selected Double").
 */
export function TimePicker({ range, initial, onSave }: { range: boolean; initial: TRange; onSave: (r: TRange) => void }) {
  const [from, setFrom] = useState(initial.from ?? (range ? '08:00' : nextQuarter()));
  const [to, setTo] = useState(initial.to ?? '16:00');
  const bad = range && toMin(to) <= toMin(from);
  const summary = range ? (bad ? 'End must be after start' : `${from} – ${to} · ${fmtDuration(from, to)}`) : `${from}`;
  return (
    <>
      <div className="m-sheet__body m-time">
        {!range && <div className="m-quick"><Button variant="secondary" size="md" onClick={() => setFrom(nextQuarter())}>Now</Button></div>}
        {range && <p className={cx('m-sum', bad && 'is-error')} aria-live="polite">{bad && <Icon name="warning" size={16} />}{summary}</p>}
        <div className="m-time__groups">
          <TimeGroup label={range ? 'Start' : 'Time'} value={from} onChange={setFrom} autofocus />
          {range && <TimeGroup label="End" value={to} onChange={setTo} />}
        </div>
      </div>
      <SheetFoot clear="Clear" onClear={() => onSave({})} action="Save" actionDisabled={bad} onAction={() => onSave(range ? { from, to } : { from })} />
    </>
  );
}

/* ------------------------------------------------------------------ status tiles (inline) */

/** RAM "Status buttons": 140 x 96 picture tiles on the page itself, no sheet. Each is a toggle; several can be on. */
export function StatusTiles({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const id = useId();
  return (
    <div className="m-fsec">
      <span id={id} className="m-label">Status</span>
      <div className="m-tiles" role="group" aria-labelledby={id}>
        {STATUSES.map((s) => {
          const on = value.includes(s.value);
          return (
            <button key={s.value} type="button" className="m-tile" aria-pressed={on}
              onClick={() => onChange(on ? value.filter((x) => x !== s.value) : [...value, s.value])}>
              <span className="m-tile__art" aria-hidden="true" style={{ ['--art' as string]: `url("${ART[s.value]}")` }} />
              <span className="m-tile__label">{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
