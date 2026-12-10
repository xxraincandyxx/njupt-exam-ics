import { useEffect, useId, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { dayKey, formatDay, formatRange, type DayGroup } from '../lib/format';
import { useI18n } from '../lib/i18n';

export default function ExamHeatmap({ groups, excluded }: { groups: DayGroup[]; excluded: ReadonlySet<string> }) {
  const { lang, t } = useI18n();
  const selectedByDay = new Map(groups.map(group => [
    group.key, group.exams.filter(exam => !excluded.has(exam.id)),
  ]));
  const months = new Map(groups.map(({ key, date }) => [key.slice(0, 7), date]));
  const monthLabel = new Intl.DateTimeFormat(lang === 'zh' ? 'zh-CN' : 'en-US', {
    month: 'short', year: 'numeric',
  });
  const weekdays = lang === 'zh' ? ['一', '三', '五', '日'] : ['M', 'W', 'F', 'S'];

  const tooltipId = useId();
  const [active, setActive] = useState<{ key: string; date: Date; anchor: HTMLElement } | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>();
  const cancelHide = () => clearTimeout(hideTimer.current);
  const close = () => { cancelHide(); setActive(null); };
  const leave = () => {
    cancelHide();
    // Allow the pointer to cross the small gap into the details card.
    hideTimer.current = setTimeout(() => setActive(null), 140);
  };
  const show = (key: string, date: Date, anchor: HTMLElement) => {
    cancelHide();
    setActive({ key, date, anchor });
  };
  useEffect(() => () => clearTimeout(hideTimer.current), []);
  useLayoutEffect(() => {
    const card = panel.current;
    if (!active || !card) return;
    const place = () => {
      const box = active.anchor.getBoundingClientRect();
      if (!active.anchor.isConnected || box.bottom <= 0 || box.top >= window.innerHeight) {
        setActive(null);
        return;
      }
      const gap = 6;
      const above = box.top - gap - 8;
      const below = window.innerHeight - box.bottom - gap - 8;
      const up = card.scrollHeight > below && above > below;
      card.style.maxHeight = Math.max(0, up ? above : below) + 'px';
      card.style.top = (up ? box.top - gap - card.offsetHeight : box.bottom + gap) + 'px';
      card.style.left = Math.max(8, Math.min(box.left, document.documentElement.clientWidth - card.offsetWidth - 8)) + 'px';
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActive(null);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(card);
    window.addEventListener('scroll', place, true);
    window.addEventListener('resize', place);
    document.addEventListener('keydown', escape);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', place, true);
      window.removeEventListener('resize', place);
      document.removeEventListener('keydown', escape);
    };
  }, [active]);

  const activeExams = active ? selectedByDay.get(active.key) ?? [] : [];

  return (
    <figure className="exam-heatmap">
      <figcaption>
        <span>{t('heatmapTitle')}</span>
        <span className="heat-key">
          {t('heatmapUnit')}
          {['0', '1', '2', '3+'].map((label, level) => (
            <span key={label}><i className="heat-dot" data-level={level} />{label}</span>
          ))}
        </span>
      </figcaption>
      <div className="heat-months">
        {Array.from(months, ([month, date]) => {
          const year = date.getFullYear();
          const m = date.getMonth();
          const offset = (new Date(year, m, 1).getDay() + 6) % 7;
          const days = new Date(year, m + 1, 0).getDate();
          return (
            <div key={month} className="heat-month">
              <span className="heat-month-label">{monthLabel.format(date)}</span>
              <div className="heat-grid">
                {weekdays.map((label, i) => (
                  <span key={i} aria-hidden="true" className="heat-weekday"
                    style={{ gridColumn: 1, gridRow: i * 2 + 1 }}>{label}</span>
                ))}
                {Array.from({ length: days }, (_, i) => {
                  const day = new Date(year, m, i + 1);
                  const key = dayKey(day);
                  const exams = selectedByDay.get(key) ?? [];
                  const count = exams.length;
                  const style = { gridColumn: 2 + Math.floor((offset + i) / 7), gridRow: 1 + (offset + i) % 7 };
                  const label = formatDay(day, lang) + ' · ' + t('chipSessions', { n: count });
                  const hoverProps = {
                    onPointerEnter: (event: PointerEvent<HTMLElement>) => {
                      if (event.pointerType !== 'touch') show(key, day, event.currentTarget);
                    },
                    onPointerLeave: leave,
                  };
                  return count ? (
                    <a key={key} className="heat-day heat-dot" data-level={Math.min(3, count)}
                      href={'#exams-' + key} style={style} aria-label={label}
                      aria-describedby={active?.key === key ? tooltipId : undefined}
                      {...hoverProps} onFocus={e => {
                        if (e.currentTarget.matches(':focus-visible')) show(key, day, e.currentTarget);
                      }} onBlur={close} onClick={close}>{count}</a>
                  ) : (
                    <span key={key} className="heat-day heat-dot" data-level="0" style={style} {...hoverProps} />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
      {active && createPortal(
        <div ref={panel} id={tooltipId} role="tooltip" className="heat-detail"
          onPointerEnter={cancelHide} onPointerLeave={leave}>
          <div className="heat-detail-heading">
            <span>{formatDay(active.date, lang)}</span>
            <span>{t('chipSessions', { n: activeExams.length })}</span>
          </div>
          {activeExams.map(exam => (
            <div className="heat-detail-exam" key={exam.id}>
              <div className={exam.courseName ? 'heat-detail-name' : 'exam-code'}>{exam.courseName || exam.courseCode}</div>
              <div className="heat-detail-meta">
                <span>{formatRange(exam.start, exam.end)}</span>
                <span>{[exam.campus, exam.room].filter(Boolean).join(' · ')}</span>
              </div>
            </div>
          ))}
        </div>, document.body)}
    </figure>
  );
}
