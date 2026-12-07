import { useMemo, useRef, useState } from 'react';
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
}

const MAX_SUGGESTIONS = 10;

export default function SearchPanel({
  chips,
  onChipsChange,
  classStats,
  chipSet,
  matchedCount,
  matchedDays,
}: Props) {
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
    const t = raw.trim();
    if (!t) return;
    if (!chipSet.has(t.toUpperCase())) {
      onChipsChange([...chips, t]);
    }
    setQuery('');
    setActive(-1);
  };

  const removeChip = (raw: string) => {
    onChipsChange(chips.filter((c) => c !== raw));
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
    // Focus moving anywhere inside the search box (chip ✕, suggestions) is
    // not a real blur; suggestions use mousedown+preventDefault so they are
    // covered by relatedTarget already pointing back into the container.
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
              title={stat ? `${stat.count} sessions` : 'Not found in loaded schedules'}
            >
              {c}
              {stat && <em>{stat.count}</em>}
              <button
                type="button"
                className="chip-x"
                aria-label={`Remove ${c}`}
                onClick={() => removeChip(c)}
              >
                <IconX />
              </button>
            </span>
          );
        })}
        <input
          className="chipbox-input"
          placeholder={chips.length === 0 ? 'Type a class, e.g. B230101' : 'Add another class…'}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={onBlur}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          spellCheck={false}
          autoComplete="off"
          aria-label="Class code"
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
            <span className="suggest-count">{s.count} sessions</span>
          </button>
        ))}
      </div>

      <div className="search-hint">
        {chips.length === 0 ? (
          <>
            One or more class codes, separated by commas — suggestions open as you
            type. Unknown codes are kept but marked with a dashed outline.
          </>
        ) : matchedCount > 0 ? (
          <>
            <strong>{matchedCount}</strong> session{matchedCount === 1 ? '' : 's'} across{' '}
            <strong>{matchedDays}</strong> day{matchedDays === 1 ? '' : 's'} involve{' '}
            {chips.length === 1 ? 'this class' : 'these classes'}.
          </>
        ) : (
          <>No sessions found for the classes above — double-check the code, e.g. B230101.</>
        )}
      </div>
    </div>
  );
}
