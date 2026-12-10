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
                  const details = exams.map(exam => [
                    formatRange(exam.start, exam.end),
                    exam.courseName || exam.courseCode,
                    [exam.campus, exam.room].filter(Boolean).join(' · '),
                  ].filter(Boolean).join('  ')).join('\n');
                  return count ? (
                    <a key={key} className="heat-day heat-dot" data-level={Math.min(3, count)}
                      href={'#exams-' + key} style={style} aria-label={label} aria-description={details}
                      title={label + '\n' + details}>{count}</a>
                  ) : (
                    <span key={key} className="heat-day heat-dot" data-level="0" style={style} title={label} />
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
