import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { Button, Icon, IconButton, type IconName, type SelectOption } from '../../src';
import { cx } from '../../src/utils';

/**
 * The Syn Select field (same classes as <Select>), but it opens a sheet instead of the inline list.
 * Several values follow Syn's Type Multiple: the first value inside the field plus a "+N" counter (`.syn-select__count`).
 * The end icon says what opens: the chevron for a list (as on the RAM filters page), "calendar" for a date, "time" for a time (as Syn's date and time inputs).
 */
export function SheetField({ label, value, values, placeholder = 'Choose', icon = 'chevron-down', onOpen, expanded, hint }: {
  label: string; value?: string; values?: SelectOption[]; placeholder?: string; icon?: IconName | null; onOpen: () => void; expanded?: boolean; hint?: string;
}) {
  const id = useId();
  const shown = values?.length ? values[0].label : value;
  const more = values && values.length > 1 ? values.length - 1 : 0;
  return (
    <div className={cx('syn-field', 'syn-select', 'syn-field--lg', 'syn-field--outside', 'syn-field--no-label', values && 'syn-select--multiple', shown && 'has-value', 'm-field')}>
      <span id={`${id}-l`} className="syn-field__outer-label">{label}</span>
      <div className="syn-select__anchor">
        <button type="button" className="syn-field__box syn-select__trigger" aria-haspopup="dialog" aria-expanded={expanded}
          aria-labelledby={`${id}-l ${id}-v`} data-field={label} onClick={onOpen}>
          <span className="syn-field__stack">
            <span id={`${id}-v`} className={cx('syn-select__value', !shown && 'is-placeholder')}>
              {shown ?? placeholder}
              {more > 0 && <span className="syn-visually-hidden">{`, ${values!.slice(1).map((o) => o.label).join(', ')}`}</span>}
            </span>
          </span>
          {more > 0 && <span className="syn-select__count" aria-hidden>+{more}</span>}
          {icon && <Icon name={icon} size={icon === 'chevron-down' ? 18 : 24} className={cx('m-field__next', icon === 'chevron-down' && 'm-field__next--chev')} />}
        </button>
      </div>
      {hint && <p className="m-field__hint">{hint}</p>}
    </div>
  );
}

/** Bottom sheet: one per screen. The filters page is grey (RAM filters); every page opened from it, and every picker, is white. Scrim, 48px top corners, grab handle, focus kept inside, Escape handled by the owner. */
export function Sheet({ open, tall, grey, labelledBy, onClose, onEscape, children }: {
  open: boolean; tall?: boolean; grey?: boolean; labelledBy: string; onClose: () => void; onEscape: () => void; children: ReactNode;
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
    const f = [...ref.current.querySelectorAll<HTMLElement>('button:not(:disabled),input:not(:disabled),[tabindex="0"]')].filter((el) => el.offsetParent);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  };
  return (
    <>
      <div className={cx('m-scrim', open && 'is-open')} onClick={onClose} aria-hidden />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={labelledBy} hidden={!open} onKeyDown={onKey}
        className={cx('m-sheet', open && 'is-open', tall && 'is-tall', grey && 'is-grey')} style={drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : undefined}>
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

/**
 * One rule for every sheet: no X. A sheet closes with a drag down, a tap on the dimmed screen, Back / Esc, or its
 * footer button. For keyboard and screen-reader users a "Close" button stays in the tab order and shows only on focus.
 */
export function SheetHeader({ id, title, onBack, onClose }: { id: string; title: string; onBack?: () => void; onClose: () => void }) {
  return (
    <div className="m-sheet__head">
      {onBack && <IconButton icon="back" label="Back to filters" size="sm" onClick={onBack} />}
      <h2 id={id} className="m-sheet__title">{title}</h2>
      <Button variant="secondary" size="sm" className="m-sheet__sr-close" onClick={onClose}>Close</Button>
    </div>
  );
}

/** Sheet footer: two equal 48px buttons, Clear (outline) and the main action, as on the RAM filters page. */
export function SheetFoot({ clear, onClear, clearDisabled, action, onAction, actionDisabled }: {
  clear: string; onClear: () => void; clearDisabled?: boolean; action: string; onAction: () => void; actionDisabled?: boolean;
}) {
  return (
    <div className="m-sheet__foot">
      <Button variant="secondary" size="md" disabled={clearDisabled} onClick={onClear}>{clear}</Button>
      <Button variant="primary" size="md" disabled={actionDisabled} onClick={onAction}>{action}</Button>
    </div>
  );
}
