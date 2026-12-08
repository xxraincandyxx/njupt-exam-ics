import { useI18n } from '../lib/i18n';
import { IconAlert, IconDownload } from './icons';

interface Props {
  selectedCount: number;
  matchedCount: number;
  conflictCount: number;
  reminder: boolean;
  onReminder: (on: boolean) => void;
  onDownload: () => void;
  onSaveImage: () => void;
  onExportPdf: () => void;
  onReset: () => void;
}

export default function ActionBar({
  selectedCount,
  matchedCount,
  conflictCount,
  reminder,
  onReminder,
  onDownload,
  onSaveImage,
  onExportPdf,
  onReset,
}: Props) {
  const { t } = useI18n();
  return (
    <div className="action-bar">
      <div className="action-bar-inner">
        <div className="ab-info">
          <span className="step-label">{t('stepExport')}</span>
          <span className="ab-count">
            {t('selectedCount', { sel: selectedCount, total: matchedCount })}
          </span>
          {conflictCount > 0 && (
            <span className="ab-conflict" title={t('conflictTitle')}>
              <IconAlert />{' '}
              {t('conflict', { n: conflictCount, s: conflictCount === 1 ? '' : 's' })}
            </span>
          )}
        </div>
        <div className="ab-actions">
          <button
            type="button"
            className="ab-reset"
            onClick={onReset}
            title={t('recheckAllTitle')}
          >
            {t('recheckAll')}
          </button>
          <label className="ab-reminder">
            <input
              type="checkbox"
              className="check check-sm"
              checked={reminder}
              onChange={(e) => onReminder(e.target.checked)}
            />
            {t('reminder')}
          </label>
          <button
            type="button"
            className="btn-secondary"
            disabled={selectedCount === 0}
            onClick={onSaveImage}
          >
            <IconDownload />
            {t('saveImage')}
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={selectedCount === 0}
            onClick={onExportPdf}
          >
            {t('exportPdf')}
          </button>
          <button
            type="button"
            className="btn-primary"
            disabled={selectedCount === 0}
            onClick={onDownload}
          >
            <IconDownload />
            {t('download', { n: selectedCount })}
          </button>
        </div>
      </div>
    </div>
  );
}
