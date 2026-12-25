import {
  EXISTENCE_FILTER_OPTIONS,
  type ExistenceFilter,
} from './existenceStatus';

interface ExistenceFilterPillsProps {
  value: ExistenceFilter;
  deletedCount: number;
  onChange: (filter: ExistenceFilter) => void;
}

export function ExistenceFilterPills({
  value,
  deletedCount,
  onChange,
}: ExistenceFilterPillsProps) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-1">
      {EXISTENCE_FILTER_OPTIONS.map((option) => {
        const active = value === option.id;
        const suffix =
          option.id === 'DELETED' && deletedCount > 0 ? ` (${deletedCount})` : '';
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => onChange(option.id)}
            className={`cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
              active
                ? 'bg-white dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            {option.label}
            {suffix}
          </button>
        );
      })}
    </div>
  );
}
