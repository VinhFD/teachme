'use client';

import { Search, ArrowUpDown, Filter, RotateCcw } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useTranslations } from '@/contexts/locale-context';

export interface FilterOption {
  value: string;
  label: string;
}

interface DataTableControlsProps {
  searchPlaceholder?: string;
  searchValue: string;
  onSearchChange: (value: string) => void;
  filters?: {
    id: string;
    label: string;
    value: string;
    options: FilterOption[];
    onChange: (value: string) => void;
  }[];
  sortLabel?: string;
  sortValue: string;
  sortOptions: FilterOption[];
  onSortChange: (value: string) => void;
  onReset?: () => void;
  resultCount?: number;
  totalCount?: number;
}

export function DataTableControls({
  searchPlaceholder,
  searchValue,
  onSearchChange,
  filters = [],
  sortLabel,
  sortValue,
  sortOptions,
  onSortChange,
  onReset,
  resultCount,
  totalCount,
}: DataTableControlsProps) {
  const t = useTranslations();
  const resolvedSearchPlaceholder = searchPlaceholder ?? t('dashboard.dataTable.searchPlaceholder');
  const resolvedSortLabel = sortLabel ?? t('dashboard.dataTable.sort');

  return (
    <div className="space-y-4 mb-6">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle w-5 h-5" />
        <Input
          type="text"
          placeholder={resolvedSearchPlaceholder}
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10"
        />
      </div>

      <div className="flex flex-wrap items-end gap-3">
        {filters.length > 0 && (
          <div className="flex items-center gap-1 text-sm text-blue-700 shrink-0 pb-2">
            <Filter className="w-4 h-4" />
            <span className="font-medium">{t('dashboard.dataTable.filter')}</span>
          </div>
        )}
        {filters.map((f) => (
          <div key={f.id} className="min-w-[140px] flex-1 max-w-[200px]">
            <label htmlFor={f.id} className="block text-xs font-medium text-content mb-1">
              {f.label}
            </label>
            <select
              id={f.id}
              value={f.value}
              onChange={(e) => f.onChange(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {f.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        ))}

        <div className="min-w-[160px] flex-1 max-w-[220px]">
          <label htmlFor="table-sort" className="block text-xs font-medium text-content mb-1">
            <span className="inline-flex items-center gap-1">
              <ArrowUpDown className="w-3 h-3" />
              {resolvedSortLabel}
            </span>
          </label>
          <select
            id="table-sort"
            value={sortValue}
            onChange={(e) => onSortChange(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {onReset && (
          <Button type="button" variant="outline" size="sm" onClick={onReset} className="mb-0.5">
            <RotateCcw className="w-4 h-4 mr-1" />
            {t('dashboard.dataTable.reset')}
          </Button>
        )}
      </div>

      {resultCount !== undefined && (
        <p className="text-sm text-content">
          {t('dashboard.dataTable.showing')}{' '}
          <span className="font-semibold text-blue-900">{resultCount}</span>
          {totalCount !== undefined && totalCount !== resultCount && (
            <>
              {' '}
              {t('common.of')} {totalCount} {t('dashboard.dataTable.items')}
            </>
          )}
          {totalCount !== undefined && totalCount === resultCount && (
            <> {t('dashboard.dataTable.items')}</>
          )}
        </p>
      )}
    </div>
  );
}
