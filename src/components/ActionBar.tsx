import { IconAlert, IconDownload } from './icons';

interface Props {
  selectedCount: number;
  matchedCount: number;
  conflictCount: number;
  reminder: boolean;
  onReminder: (on: boolean) => void;
  onDownload: () => void;
  onReset: () => void;
}

export default function ActionBar({
  selectedCount,
  matchedCount,
  conflictCount,
  reminder,
  onReminder,
  onDownload,
  onReset,
}: Props) {
  return (
    <div className="action-bar">
      <div className="action-bar-inner">
        <div className="ab-info">
          <span className="step-label">03 · Export</span>
          <span className="ab-count">
            <strong>{selectedCount}</strong> of {matchedCount} selected
          </span>
          {conflictCount > 0 && (
            <span
              className="ab-conflict"
              title="Some selected exams share the same time slot — you can only attend one of them."
            >
              <IconAlert /> {conflictCount} overlapping exam
              {conflictCount === 1 ? '' : 's'}
            </span>
          )}
        </div>
        <div className="ab-actions">
          <button
            type="button"
            className="ab-reset"
            onClick={onReset}
            title="Re-check every exam in the list"
          >
            Re-check all
          </button>
          <label className="ab-reminder">
            <input
              type="checkbox"
              className="check check-sm"
              checked={reminder}
              onChange={(e) => onReminder(e.target.checked)}
            />
            30-min reminder
          </label>
          <button
            type="button"
            className="btn-primary"
            disabled={selectedCount === 0}
            onClick={onDownload}
          >
            <IconDownload />
            Download .ics ({selectedCount})
          </button>
        </div>
      </div>
    </div>
  );
}
