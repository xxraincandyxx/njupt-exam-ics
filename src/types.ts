/** A single exam session, normalized from any schedule table. */
export interface Exam {
  /** Stable content hash — identical rows across files share the same id. */
  id: string;
  /** Dedup key used when merging datasets. */
  key: string;
  campus: string;
  /** College offering the course (开课学院). */
  college: string;
  courseCode: string;
  courseName: string;
  /** Administrative classes (行政班级) taking this session. */
  classes: string[];
  teachers: string[];
  studentCount: string;
  start: Date;
  end: Date;
  room: string;
  studentColleges: string[];
  /** Dataset labels this exam was found in (merged across files). */
  sources: string[];
}

/** Sessions a schedule lists under a bare cohort year (“2026”) instead of class codes. */
export interface CohortOffer {
  /** Cohort year as it appears in the class column. */
  year: string;
  count: number;
  /** Distinct course names, already joined for display. */
  courses: string;
}

export interface SkippedRow {
  /** 1-based row number in the sheet. */
  row: number;
  reason: string;
}

export interface ParseResult {
  exams: Exam[];
  skipped: SkippedRow[];
  /** Total data rows seen under the header. */
  totalRows: number;
  /** Detected column mapping: field → header text as it appeared. */
  mapping: Partial<Record<ExamField, string>>;
}

export type ExamField =
  | 'campus'
  | 'college'
  | 'courseCode'
  | 'courseName'
  | 'classes'
  | 'teachers'
  | 'studentCount'
  | 'time'
  | 'room'
  | 'studentColleges';

export interface Dataset {
  id: string;
  label: string;
  /** Where the data came from: 'bundled' or 'upload'. */
  kind: 'bundled' | 'upload';
  status: 'loading' | 'ready' | 'error';
  exams: Exam[];
  skipped: SkippedRow[];
  error?: string;
}
