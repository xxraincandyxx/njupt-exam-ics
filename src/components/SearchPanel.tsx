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
  matchedCount: number;
  matchedDays: number;
}

const MAX_SUGGESTIONS = 10;

export default function SearchPanel({
  chips,
  onChipsChange,
  classStats,
  matchedCount,
  matchedDays,
}: Props) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);

  const chipSet = useMemo(
    () => new Set(chips.map((c) => c.toUpperCase())),
    [chips],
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
    const upper = t.toUpperCase();
    if (!chipSet.has(upper)) {
      onChipsChange([...chips, t]);
    }
    setQuery('');
    setActive(-1);
  };

  const removeChip = (raw: string) => {
    onChipsChange(chips.filter((c) => c !== raw));
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => Math.min(i + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const pick = open && active >= 0 ? suggestions[active] : undefined;
      addChip(pick ? pick.name : query);
      setOpen(false);
    } else if (e.key === ',' || e.key === ' ' || e.key === 'Tab') {
      if (query.trim()) {
        e.preventDefault();
        addChip(query);
        setOpen(false);
      }
    } else if (e.key === 'Backspace') {
      if (!query && chips.length > 0) {
        onChipsChange(chips.slice(0, -1));
      }
    } else if (e.key === 'Escape') {
      setQuery('');
      setOpen(false);
      setActive(-1);
    }
  };

  const onPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const text = e.clipboardData.getData('text');
    if (/[,，;；、\n\t]/.test(text)) {
      e.preventDefault();
      for (const part of text.split(/[,，;；、\n\t]+/)) addChip(part);
    }
  };

  const commitIfComplete = () => {
    if (query.trim()) addChip(query);
    setOpen(false);
  };

  return (
    <div className="search">
      <div className={`chipbox ${open ? 'is-open' : ''}`}>
        {chips.map((c) => {
          const stat = classStats.find((s) => s.name.toUpperCase() === c.toUpperCase());
          return (
            <span key={c} className={`chip ${stat ? '' : 'chip-unknown'}`} title={stat ? `${stat.count} sessions` : 'Not found in loaded schedules'}>
              {c}
              {stat && <em>{stat.count}</em>}
              <button type="button" className="chip-x" aria-label={`Remove ${c}`} onClick={() => removeChip(c)}>
                <IconX />
              </button>
            </span>
          );
        })}
        <input
          ref={inputRef}
          className="chipbox-input"
          placeholder={chips.length === 0 ? 'Type a class, e.g. B230101' : 'Add another class…'}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => { setOpen(false); commitIfComplete(); }, 120)}
          onKeyDown={onKeyDown}
          onPaste={onPaste}
          spellCheck={false}
          autoComplete="off"
          aria-label="Class code"
        />
      </div>

      <div className={`suggest ${open && suggestions.length > 0 ? 'is-open' : ''}`} role="listbox">
        {suggestions.map((s, i) => (
          <button
            type="button"
            key={s.name}
            role="option"
            aria-selected={i === active}
            className={`suggest-item ${i === active ? 'is-active' : ''} ${chipSet.has(s.name.toUpperCase()) ? 'is-chosen' : ''}`}
            onMouseEnter={() => setActive(i)}
            onMouseDown={(e) => {
              e.preventDefault();
              addChip(s.name);
              inputRef.current?.focus();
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
            Type one or more class codes — separate them with commas. Tip: press Enter to
            accept the top suggestion.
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
