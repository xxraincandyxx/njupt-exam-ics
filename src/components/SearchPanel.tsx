import { useMemo, useRef, useState } from 'react';
import type { CohortOffer } from '../types';
import { useI18n } from '../lib/i18n';
import { IconX } from './icons';

export interface ClassStat {
  /** Original casing as first seen in the data. */
  name: string;
  /** Number of exam sessions involving this class. */
  count: number;
}

interface Props {
  chips: string[];
  onChipsChange: (chips: string[]) => void;
  classStats: ClassStat[];
  /** Upper-cased chips, shared with the exam list highlight. */
  chipSet: Set<string>;
  matchedCount: number;
  matchedDays: number;
  /** Sessions the schedule lists under a bare cohort year that matches the chosen classes’ cohort. */
  cohortOffers: CohortOffer[];
}

const MAX_SUGGESTIONS = 10;

export default function SearchPanel({
  chips,
  onChipsChange,
  classStats,
  chipSet,
  matchedCount,
  matchedDays,
  cohortOffers,
}: Props) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const statMap = useMemo(
    () => new Map(classStats.map((c) => [c.name.toUpperCase(), c] as const)),
    [classStats],
  );

  const suggestions = useMemo(() => {
    const q = query.trim().toUpperCase();
    const byCount = (a: ClassStat, b: ClassStat) => b.count - a.count;
    if (!q) return [...classStats].sort(byCount).slice(0, MAX_SUGGESTIONS);
    const starts: ClassStat[] = [];
    const incl: ClassStat[] = [];
    for (const c of classStats) {
      const u = c.name.toUpperCase();
      if (u.startsWith(q)) starts.push(c);
      else if (u.includes(q)) incl.push(c);
    }
    return [...starts.sort(byCount), ...incl.sort(byCount)].slice(0, MAX_SUGGESTIONS);
  }, [query, classStats]);

  const addChip = (raw: string) => {
    const token = raw.trim();
    if (!token) return;
    if (!chipSet.has(token.toUpperCase())) {
      onChipsChange([...chips, token]);
    }
    setQuery('');
    setActive(-1);
  };

  const removeChip = (raw: string) => {
    onChipsChange(chips.filter((c) => c !== raw));
  };

  // Used by the cohort offer: its link disappears along with the offer, so
  // land focus on the chip it just added instead of the top of the document.
  const addChipAndFocusIt = (raw: string) => {
    addChip(raw);
    requestAnimationFrame(() => {
      containerRef.current
        ?.querySelector<HTMLElement>('.chip:last-of-type .chip-x')
        ?.focus();
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // While an IME is composing, keys belong to the input method.
    if (e.nativeEvent.isComposing) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      addChip(open && active >= 0 ? suggestions[active].name : query);
      setOpen(false);
    } else if ((e.key === ',' || e.key === ' ') && query.trim()) {
      e.preventDefault();
      addChip(query);
      setOpen(false);
    } else if (e.key === 'Backspace' && !query && chips.length > 0) {
      onChipsChange(chips.slice(0, -1));
    } else if (e.key === 'Escape') {
      setQuery('');
      setOpen(false);
      setActive(-1);
    }
  };

  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text');
    if (/[,，;；、|\n\r\t]+| {2,}/.test(text)) {
      e.preventDefault();
      for (const part of text.split(/[,，;；、|\n\r\t]+| {2,}/)) addChip(part);
    }
  };

  const onBlur = (e: React.FocusEvent) => {
    // Focus moving anywhere inside the search box (chip ✕, cohort offer,
    // suggestions) is not a real blur; suggestions use mousedown+preventDefault
    // so they are covered by relatedTarget already pointing back into the
    // container.
    if (e.relatedTarget && containerRef.current?.contains(e.relatedTarget)) return;
    setOpen(false);
    setActive(-1);
    // Commit only what is unambiguously a known class; anything else stays
    // in the input for the user to finish.
    const q = query.trim();
    if (q && statMap.has(q.toUpperCase())) addChip(q);
  };

  const dropdownId = 'class-suggestions';

  return (
    <div className="search" ref={containerRef}>
      <div className={`chipbox ${open ? 'is-open' : ''}`}>
        {chips.map((c) => {
          const stat = statMap.get(c.toUpperCase());
          return (
            <span
              key={c}
              className={`chip ${stat ? '' : 'chip-unknown'}`}
              title={stat ? t('chipSessionsTitle', { n: stat.count }) : t('chipUnknownTitle')}
            >
              {c}
              {stat && <em>{stat.count}</em>}
              <button
                type="button"
                className="chip-x"
                aria-label={t('removeChip', { c })}
                onClick={() => removeChip(c)}
              >
                <IconX />
              </button>
            </span>
          );
        })}
        <input
          className="chipbox-input"
          placeholder={chips.length === 0 ? t('placeholderNew') : t('placeholderAdd')}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={(e) => {
            setOpen(true);
            // on short/mobile screens, bring the search box to the top so the
            // inline suggestion list stays fully visible
            if (window.matchMedia('(max-width: 640px)').matches) {
              e.currentTarget.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }
          }}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          spellCheck={false}
          autoComplete="off"
          aria-label={t('searchLabel')}
          role="combobox"
          aria-expanded={open && suggestions.length > 0}
          aria-controls={dropdownId}
          aria-activedescendant={
            open && active >= 0 ? `${dropdownId}-opt-${active}` : undefined
          }
        />
      </div>

      <div
        id={dropdownId}
        className={`suggest ${open && suggestions.length > 0 ? 'is-open' : ''}`}
        role="listbox"
      >
        {suggestions.map((s, i) => (
          <button
            type="button"
            key={s.name}
            id={`${dropdownId}-opt-${i}`}
            role="option"
            aria-selected={i === active}
            className={`suggest-item ${i === active ? 'is-active' : ''} ${chipSet.has(s.name.toUpperCase()) ? 'is-chosen' : ''}`}
            onMouseEnter={() => setActive(i)}
            onMouseDown={(e) => {
              e.preventDefault();
              addChip(s.name);
            }}
          >
            <span className="suggest-name">{s.name}</span>
            <span className="suggest-count">{t('suggestCount', { n: s.count })}</span>
          </button>
        ))}
      </div>

      <div className="search-hint">
        {chips.length === 0 ? (
          t('hintEmpty')
        ) : matchedCount > 0 ? (
          t('hintMatched', {
            n: matchedCount,
            s: matchedCount === 1 ? '' : 's',
            d: matchedDays,
            ds: matchedDays === 1 ? '' : 's',
            target: chips.length === 1 ? t('thisClass') : t('theseClasses'),
          })
        ) : (
          t('hintNone')
        )}
      </div>

      {cohortOffers.map((o) => (
        <p className="search-offer" key={o.year}>
          <span>{t('cohortHint', { n: o.count, year: o.year, courses: o.courses })}</span>{' '}
          <button
            type="button"
            className="offer-add"
            onFocus={() => {
              // Tabbing here passes through the input, which opens suggestions.
              setOpen(false);
              setActive(-1);
            }}
            onClick={() => addChipAndFocusIt(o.year)}
          >
            {t('cohortAdd', { year: o.year })}
          </button>
        </p>
      ))}
    </div>
  );
}
