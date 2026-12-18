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
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MIN_YEAR = 1950;
type YmView = 'days' | 'years' | 'months';

/**
 * Syn "Date Picker Calendar" in a sheet: quick picks, the live summary, then the months one under another (scroll).
 * On top sticks the library calendar header, Material style — ‹ chevron, the "Month/Year" switcher, chevron › — with
 * the weekdays. The header names the month in view; the chevrons scroll to the month before / after. The switcher
 * opens the year grid, then the month grid (Syn "Months Large") under the header, and the list jumps to that month. 48px day cells with a 44px circle; the chosen day is an Eerie Black
 * circle, a period is a Misty Rose band; today has a Candy Apple ring. Past days can be chosen too (filters look back).
 */
export function DatePicker({ range, initial, onSave }: { range: boolean; initial: DRange; onSave: (r: DRange) => void }) {
  const t0 = today();
  const maxYear = t0.getFullYear() + 10;
  const from = initial.start ? parse(initial.start) : t0;
  const [start, setStart] = useState(new Date(from.getFullYear(), from.getMonth(), 1));
  const [count, setCount] = useState(12);
  const [cur, setCur] = useState(0);
  const months = Array.from({ length: count }, (_, i) => new Date(start.getFullYear(), start.getMonth() + i, 1));
  const month = months[Math.min(cur, count - 1)];
  const [sel, setSel] = useState<DRange>(initial);
  const [view, setView] = useState<YmView>('days');
  const [yr, setYr] = useState(month.getFullYear());
  const [dec, setDec] = useState(Math.floor(month.getFullYear() / 10) * 10);
  const focusNext = useRef<string | null>(null);
  const scrollTo = useRef<number | null>(null);
  const body = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const sumId = useId();

  const y = month.getFullYear(); const mo = month.getMonth();
  const section = (i: number) => body.current?.querySelectorAll<HTMLElement>('.m-cal__month')[i];
  /* Chevrons: scroll to the month before / after; past the ends the list grows. */
  const go = (n: number) => {
    const i = cur + n;
    if (i < 0) { setStart(new Date(start.getFullYear(), start.getMonth() - 1, 1)); setCount(count + 1); scrollTo.current = 0; setCur(0); return; }
    if (i >= count) setCount(count + 6);
    scrollTo.current = i; setCur(i);
    if (i < count) section(i)?.scrollIntoView({ block: 'start' });
  };
  /* The header follows the scroll: the month whose title has passed under it. */
  const onScroll = () => {
    const el = body.current; if (!el || view !== 'days') return;
    if (scrollTo.current !== null) return;
    const line = (top.current?.getBoundingClientRect().bottom ?? 0) + 24;
    const all = Array.from(el.querySelectorAll<HTMLElement>('.m-cal__month'));
    let i = 0; all.forEach((sec, k) => { if (sec.getBoundingClientRect().top <= line) i = k; });
    if (i !== cur) setCur(i);
    if (el.scrollTop + el.clientHeight > el.scrollHeight - 400) setCount((c) => c + 6);
  };

  useEffect(() => {
    if (scrollTo.current !== null) {
      const i = scrollTo.current;
      section(i)?.scrollIntoView({ block: 'start' });
      requestAnimationFrame(() => { scrollTo.current = null; });
    }
    const want = focusNext.current; focusNext.current = null;
    if (!want) return;
    body.current?.querySelector<HTMLElement>(want === 'switch' ? '.m-ym__label' : want === 'grid' ? '.m-ym__cell[tabindex="0"]' : `[data-d="${want}"]`)?.focus({ preventScroll: true });
  }, [start, count, cur, view]); // eslint-disable-line react-hooks/exhaustive-deps

  const jump = (d: Date) => { setStart(new Date(d.getFullYear(), d.getMonth(), 1)); setCount(12); setCur(0); scrollTo.current = 0; };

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
  const pickQuick = (r: DRange) => {
    setSel(r);
    const s = parse(r.start!); const i = months.findIndex((m) => m.getFullYear() === s.getFullYear() && m.getMonth() === s.getMonth());
    if (i < 0) jump(s);
    setView('days');
  };
  const summary = range
    ? sel.start && sel.end ? `${fmtRange(sel)} · ${daysBetween(sel.start, sel.end)} days` : sel.start ? 'Now choose the last day' : 'Choose the first day'
    : sel.start ? fmtLong(parse(sel.start)) : 'Choose a day';
  const ready = range ? Boolean(sel.start && sel.end) : Boolean(sel.start);

  /* Day grid keys: arrows move a day / a week and turn the page at the month edge. */
  const onDayKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
    const cur = (e.target as HTMLElement).dataset.d;
    if (!step || !cur) return;
    e.preventDefault();
    const nd = addDays(parse(cur), step);
    body.current?.querySelector<HTMLButtonElement>(`[data-d="${iso(nd)}"]`)?.focus();
  };
  /* Year / month grid keys: arrows move in the 3-column grid; Escape goes one step back. */
  const onGridKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault(); e.stopPropagation();
      focusNext.current = view === 'years' ? 'switch' : 'grid';
      return setView(view === 'years' ? 'days' : 'years');
    }
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3 }[e.key];
    if (!step) return;
    const all = Array.from((e.currentTarget as HTMLElement).querySelectorAll<HTMLButtonElement>('.m-ym__cell:not(:disabled)'));
    const i = all.indexOf(e.target as HTMLButtonElement);
    if (i < 0) return;
    e.preventDefault();
    all[Math.min(all.length - 1, Math.max(0, i + step))]?.focus();
  };

  /* The header: same place in every view, like Material. */
  const head = view === 'days'
    ? { prev: 'Previous month', next: 'Next month', canPrev: !(y <= MIN_YEAR && mo === 0), canNext: !(y >= maxYear && mo === 11),
      page: go, text: fmtMonth(month), open: false, label: `${fmtMonth(month)}, choose month and year`,
      toggle: () => { setYr(y); setDec(Math.floor(y / 10) * 10); focusNext.current = 'grid'; setView('years'); } }
    : view === 'years'
      ? { prev: 'Earlier years', next: 'Later years', canPrev: dec - 1 > MIN_YEAR, canNext: dec + 10 < maxYear,
        page: (n: number) => setDec(dec + n * 10), text: `${dec} – ${dec + 9}`, open: true, label: 'Close years, back to days',
        toggle: () => { focusNext.current = 'switch'; setView('days'); } }
      : { prev: 'Previous year', next: 'Next year', canPrev: yr > MIN_YEAR, canNext: yr < maxYear,
        page: (n: number) => setYr(yr + n), text: String(yr), open: true, label: `${yr}, choose another year`,
        toggle: () => { setDec(Math.floor(yr / 10) * 10); focusNext.current = 'grid'; setView('years'); } };

  const cells = view === 'years'
    ? Array.from({ length: 12 }, (_, i) => dec - 1 + i).map((v, i) => ({
      key: v, text: String(v), label: String(v), on: v === yr, out: i === 0 || i === 11, off: v < MIN_YEAR || v > maxYear,
      act: () => { setYr(v); focusNext.current = 'grid'; setView('months'); },
    }))
    : MONTHS.map((t, i) => ({
      key: i, text: t, label: `${MONTHS_LONG[i]} ${yr}`, on: yr === y && i === mo, out: false, off: false,
      act: () => { jump(new Date(yr, i, 1)); focusNext.current = 'switch'; setView('days'); },
    }));
  const tab = (cells.find((c) => c.on && !c.off) ?? cells.find((c) => !c.off && !c.out))?.key;

  const focusDay = sel.start ?? iso(t0);

  return (
    <>
      <div className="m-sheet__body m-cal" ref={body} onScroll={onScroll}>
        <div className="m-quick" role="group" aria-label="Quick picks">
          {quick.map((q) => {
            const on = q.r.start === sel.start && q.r.end === sel.end;
            return <Button key={q.label} variant={on ? 'primary' : 'secondary'} size="md" aria-pressed={on} onClick={() => pickQuick(q.r)}>{q.label}</Button>;
          })}
        </div>
        <p id={sumId} className="m-sum" aria-live="polite">{summary}</p>
        <div className="m-cal__top" ref={top}>
          <div className="m-ym__head">
            <button type="button" className="m-ym__nav" aria-label={head.prev} disabled={!head.canPrev} onClick={() => head.page(-1)}>
              <Icon name="chevron-left" size={24} />
            </button>
            <button type="button" className="m-ym__label" aria-label={head.label} aria-expanded={head.open} onClick={head.toggle}>
              <span>{head.text}</span><Icon name={head.open ? 'chevron-up' : 'chevron-down'} size={16} />
            </button>
            <button type="button" className="m-ym__nav" aria-label={head.next} disabled={!head.canNext} onClick={() => head.page(1)}>
              <Icon name="chevron-right" size={24} />
            </button>
          </div>
          {view === 'days' && <div className="m-cal__wd" aria-hidden>{WEEKDAYS.map((w) => <span key={w}>{w}</span>)}</div>}
        </div>
        {view === 'days' ? (
          <div onKeyDown={onDayKey}>
            {months.map((m) => {
              const my = m.getFullYear(); const mm = m.getMonth();
              const lead = (m.getDay() + 6) % 7;
              const len = new Date(my, mm + 1, 0).getDate();
              return (
                <section key={iso(m)} className="m-cal__month" aria-label={fmtMonth(m)}>
                  <h3 className="m-cal__title">{fmtMonth(m)}</h3>
                  <div className="m-cal__grid">
                    {Array.from({ length: lead }, (_, i) => <span key={`x${i}`} />)}
                    {Array.from({ length: len }, (_, i) => {
                      const day = new Date(my, mm, i + 1);
                      const d = iso(day);
                      const isStart = d === sel.start; const isEnd = d === sel.end;
                      const inside = Boolean(sel.start && sel.end && d > sel.start && d < sel.end);
                      const band = Boolean(sel.start && sel.end && sel.start !== sel.end);
                      return (
                        <div key={d} className={cx('m-cal__cell', inside && 'is-in', band && isStart && 'is-start', band && isEnd && 'is-end')}>
                          <button type="button" className={cx('m-cal__day', d === iso(t0) && 'is-today')} data-d={d}
                            aria-pressed={isStart || isEnd} aria-label={`${fmtLong(day)}${d === iso(t0) ? ', today' : ''}`}
                            tabIndex={d === focusDay ? 0 : -1}
                            {...(d === focusDay ? { 'data-autofocus': '' } : {})}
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
        ) : (
          <div className="m-ym" onKeyDown={onGridKey}>
            <div className="m-ym__grid" role="group" aria-label={view === 'years' ? 'Choose a year' : `Choose a month of ${yr}`}>
              {cells.map((c) => (
                <button key={c.key} type="button" className={cx('m-ym__cell', c.out && 'is-out')} aria-pressed={c.on} aria-label={c.label}
                  disabled={c.off} tabIndex={c.key === tab ? 0 : -1} onClick={c.act}>{c.text}</button>
              ))}
            </div>
          </div>
        )}
      </div>
      <SheetFoot clear="Clear" clearDisabled={!sel.start} onClear={() => setSel({})}
        action={range && ready ? `Save · ${daysBetween(sel.start!, sel.end!)} days` : 'Save'} actionDisabled={!ready && !initial.start}
        onAction={() => onSave(sel)} />
    </>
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
        {!range && <div className="m-now"><Button variant="secondary" size="xs" shape="pill" onClick={() => setFrom(nextQuarter())}>Now</Button></div>}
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
