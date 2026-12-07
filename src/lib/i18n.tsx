import { createContext, createElement, useContext, useMemo, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'zh';

const en = {
  kicker: 'No backend · Runs locally · MIT',
  tagline:
    'Find the exams for your class, keep only what you need, and export a tidy .ics calendar file.',

  // masthead controls
  language: 'Language',
  themeToLight: 'Switch to light theme',
  themeToDark: 'Switch to dark theme',
  buyMeACoffee: 'Buy me a coffee',

  // schedules card
  schedules: 'Schedules',
  loadedSummary: '{ready} loaded · {total} sessions',
  noneLoaded: 'No schedules loaded yet',
  chipSessions: '{n} exam sessions',
  removeDataset: 'Remove {label}',
  importNotes: 'Import notes',
  importedLine: '{imported} rows imported · {skipped} skipped',
  rowLabel: 'row {n}:',
  moreRows: '… and {n} more',
  dropTitle: 'Drop your own schedule here, or click to browse',
  dropSub: '.xlsx · .xls · .csv — parsed locally, nothing is uploaded',
  formatGuide: 'Accepted table format',
  formatIntro:
    'The first row containing recognizable column names is used as the header; extra columns are ignored, and column order does not matter. Required fields are course, class list and exam time — everything else is optional and simply displayed.',
  thHeader: 'Column header (Chinese)',
  thMeaning: 'Meaning',
  thRequired: 'Required',
  thExample: 'Example',
  reqOneOf: 'one of them',
  meaningCourse: 'Course name or code',
  meaningClasses: 'Administrative classes, list allowed',
  meaningTime: 'Date and time range',
  meaningRoom: 'Room',
  meaningContext: 'Optional context columns',
  formatNote:
    'Accepted time formats include {t1}, {t2}, {t3}, plain Excel date cells, full-width punctuation, and more. If only a start time is given, a standard 110-minute exam is assumed. Rows that cannot be parsed are listed under “Import notes” instead of failing silently. CSV files in UTF-8, UTF-16 or legacy GBK encodings are all supported.',

  // steps
  stepSchedules: 'Schedules',
  stepFind: '01 · Find your class',
  stepChoose: '02 · Choose your exams',
  stepExport: '03 · Export',
  sessionsAvailable: '{n} sessions available',
  chooseHint: 'Uncheck anything you don’t need — only checked exams are exported.',

  // search
  searchLabel: 'Class code',
  placeholderNew: 'Type a class, e.g. B230101',
  placeholderAdd: 'Add another class…',
  chipSessionsTitle: '{n} sessions',
  chipUnknownTitle: 'Not found in loaded schedules',
  removeChip: 'Remove {c}',
  suggestCount: '{n} sessions',
  hintEmpty:
    'One or more class codes, separated by commas — suggestions open as you type. Unknown codes are kept but marked with a dashed outline.',
  hintMatched: '{n} session{s} across {d} day{ds} involve {target}.',
  thisClass: 'this class',
  theseClasses: 'these classes',
  hintNone: 'No sessions found for the classes above — double-check the code, e.g. B230101.',

  // exam list
  dayToggleAria: 'Toggle all exams on {d}',
  daySelected: '{sel}/{total} selected',
  overlaps: 'overlaps ×{n}',
  overlapsTitle: 'Overlaps with: {names}',
  includeExam: 'Include {name}',
  excludeExam: 'Exclude {name}',
  thisExam: 'this exam',
  clsMore: '+{n} more',
  students: '{n} students',
  durationMin: '{n} min',

  // empty / error states
  emptySessions: '{n} exam sessions',
  emptyLoaded: 'from {m} schedule{s} loaded. Type your administrative class above, e.g.',
  emptySub:
    'Multiple classes are allowed — separate them with commas. Everything runs in your browser; nothing is uploaded anywhere.',
  errorLead: 'Couldn’t load the bundled schedules:',
  errorSub:
    'Check your connection and try again — or use the drop zone above to load a schedule file yourself.',
  retry: 'Retry',

  // action bar
  selectedCount: '{sel} of {total} selected',
  conflict: '{n} overlapping exam{s}',
  conflictTitle:
    'Some selected exams share the same time slot — you can only attend one of them.',
  recheckAll: 'Re-check all',
  recheckAllTitle: 'Re-check every exam in the list',
  reminder: '30-min reminder',
  download: 'Download .ics ({n})',

  // footer
  footerNote:
    'Runs entirely in your browser — schedules and files never leave this device. Unofficial tool for NJUPT students; always double-check against official announcements.',
};

const zh: Record<keyof typeof en, string> = {
  kicker: '无后端 · 本地运行 · MIT',
  tagline: '按行政班级查找考试，勾选需要的场次，导出一份干净的 .ics 日历文件。',

  language: '语言',
  themeToLight: '切换到浅色主题',
  themeToDark: '切换到深色主题',
  buyMeACoffee: '请作者喝杯咖啡',

  schedules: '考试表',
  loadedSummary: '已加载 {ready} 份 · 共 {total} 场考试',
  noneLoaded: '尚未加载考试表',
  chipSessions: '{n} 场考试',
  removeDataset: '移除 {label}',
  importNotes: '导入记录',
  importedLine: '导入 {imported} 行 · 跳过 {skipped} 行',
  rowLabel: '第 {n} 行：',
  moreRows: '… 还有 {n} 条',
  dropTitle: '把你的考试表拖到这里，或点击选择文件',
  dropSub: '.xlsx · .xls · .csv —— 本地解析，不会上传任何内容',
  formatGuide: '表格格式说明',
  formatIntro:
    '自动在前几行中识别表头；多余列会被忽略，列顺序无所谓。必需字段为课程、班级、考试时间，其余列可选，仅用于展示。',
  thHeader: '列名（中文）',
  thMeaning: '含义',
  thRequired: '必需',
  thExample: '示例',
  reqOneOf: '二选一',
  meaningCourse: '课程名称或代码',
  meaningClasses: '行政班级，可多个',
  meaningTime: '考试日期与时间',
  meaningRoom: '考场',
  meaningContext: '其他可选列',
  formatNote:
    '支持的考试时间格式包括 {t1}、{t2}、{t3}、Excel 日期单元格、全角标点等。若只给出开始时间，按标准 110 分钟计算。无法解析的行会列在「导入记录」中，不会静默丢弃。CSV 支持 UTF-8、UTF-16 及老式 GBK 编码。',

  stepSchedules: '考试表',
  stepFind: '01 · 查找班级',
  stepChoose: '02 · 选择考试',
  stepExport: '03 · 导出',
  sessionsAvailable: '共 {n} 场考试',
  chooseHint: '取消勾选不需要的考试——只有勾选的场次才会导出。',

  searchLabel: '班级代码',
  placeholderNew: '输入班级，如 B230101',
  placeholderAdd: '添加其他班级…',
  chipSessionsTitle: '{n} 场考试',
  chipUnknownTitle: '未在已加载的考试表中找到',
  removeChip: '移除 {c}',
  suggestCount: '{n} 场',
  hintEmpty: '输入一个或多个班级代码，用逗号分隔——输入时会自动给出建议。无法识别的班级会保留，并以虚线框标出。',
  hintMatched: '共 {n} 场考试，分布在 {d} 天。',
  thisClass: '该班级',
  theseClasses: '这些班级',
  hintNone: '上面的班级没有找到考试——请核对班级代码，如 B230101。',

  dayToggleAria: '切换 {d} 当天全部考试',
  daySelected: '已选 {sel}/{total}',
  overlaps: '时间冲突 ×{n}',
  overlapsTitle: '与以下考试时间冲突：{names}',
  includeExam: '加入导出：{name}',
  excludeExam: '移出导出：{name}',
  thisExam: '该考试',
  clsMore: '+{n} 个班级',
  students: '{n} 人',
  durationMin: '{n} 分钟',

  emptySessions: '{n} 场考试',
  emptyLoaded: '来自 {m} 份考试表。在上方输入你的行政班级即可，例如',
  emptySub: '支持多个班级，用逗号分隔。全部处理都在浏览器本地完成，不会上传任何数据。',
  errorLead: '无法加载内置考试表：',
  errorSub: '请检查网络后重试——或者用上方拖放区自行加载考试表文件。',
  retry: '重试',

  selectedCount: '已选 {sel} / {total}',
  conflict: '{n} 场考试时间冲突',
  conflictTitle: '部分已选考试时间重叠——同一时间你只能参加其中一场。',
  recheckAll: '全部勾选',
  recheckAllTitle: '重新勾选列表中的所有考试',
  reminder: '提前 30 分钟提醒',
  download: '下载 .ics（{n} 场）',

  footerNote:
    '全部处理均在浏览器本地完成——考试表和文件不会离开你的设备。本工具为非官方的学生小工具，请务必以学校官方通知为准。',
};

const strings: Record<Lang, Record<string, string>> = { en, zh };

export type StringKey = keyof typeof en;

export function translate(
  lang: Lang,
  key: StringKey,
  vars?: Record<string, string | number>,
): string {
  let s = strings[lang][key] ?? strings.en[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      s = s.split(`{${k}}`).join(String(v));
    }
  }
  return s;
}

/** Parser skip reasons are English constants; render them in the UI language. */
export function translateReason(reason: string, lang: Lang): string {
  if (lang === 'en') return reason;
  if (reason.startsWith('Unparseable exam time')) {
    return `无法解析的考试时间：${reason.slice('Unparseable exam time: '.length)}`;
  }
  if (reason.startsWith('No class')) return '未填写班级（班级名称）';
  if (reason.startsWith('No course name')) return '缺少课程名称或课程代码';
  if (reason.startsWith('Duplicate row')) return '重复行（已忽略）';
  return reason;
}

export function detectLang(): Lang {
  const stored = localStorage.getItem('lang');
  if (stored === 'zh' || stored === 'en') return stored;
  return navigator.language?.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

interface I18n {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;
  tr: (reason: string) => string;
}

const I18nContext = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(detectLang);

  const value = useMemo<I18n>(() => {
    return {
      lang,
      setLang(next: Lang) {
        setLangState(next);
        localStorage.setItem('lang', next);
        document.documentElement.lang = next === 'zh' ? 'zh-CN' : 'en';
      },
      t: (key, vars) => translate(lang, key, vars),
      tr: (reason) => translateReason(reason, lang),
    };
  }, [lang]);

  return createElement(I18nContext.Provider, { value }, children);
}

export function useI18n(): I18n {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}
