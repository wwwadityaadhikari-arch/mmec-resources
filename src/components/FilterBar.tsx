'use client';

import { Search, SlidersHorizontal, X } from 'lucide-react';
import { BRANCHES, EXAM_TYPES, SEMESTERS, YEARS, FilterState } from '@/types';

interface FilterBarProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  resultCount: number;
}

export default function FilterBar({ filters, onChange, resultCount }: FilterBarProps) {
  const update = (key: keyof FilterState, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  const clearAll = () => {
    onChange({ search: '', semester: '', branch: '', exam_type: '', year: '', subject: '' });
  };

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="bg-[var(--bg-card)] border border-[var(--border)] rounded-xl p-4 space-y-4 shadow-[var(--shadow-sm)]">
      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
        <input
          type="text"
          placeholder="Search by title, subject, or code..."
          value={filters.search}
          onChange={(e) => update('search', e.target.value)}
          className="input pl-9"
        />
        {filters.search && (
          <button
            onClick={() => update('search', '')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filters row */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] font-medium">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filters
        </div>

        <select
          value={filters.exam_type}
          onChange={(e) => update('exam_type', e.target.value)}
          className="input !w-auto !py-1.5 text-xs cursor-pointer"
        >
          <option value="">All Types</option>
          {EXAM_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <select
          value={filters.semester}
          onChange={(e) => update('semester', e.target.value)}
          className="input !w-auto !py-1.5 text-xs cursor-pointer"
        >
          <option value="">All Semesters</option>
          {SEMESTERS.map((s) => (
            <option key={s} value={s}>Semester {s}</option>
          ))}
        </select>

        <select
          value={filters.branch}
          onChange={(e) => update('branch', e.target.value)}
          className="input !w-auto !py-1.5 text-xs cursor-pointer"
        >
          <option value="">All Branches</option>
          {BRANCHES.map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>

        <select
          value={filters.year}
          onChange={(e) => update('year', e.target.value)}
          className="input !w-auto !py-1.5 text-xs cursor-pointer"
        >
          <option value="">All Years</option>
          {YEARS.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>

        {hasFilters && (
          <button onClick={clearAll} className="btn-ghost py-1.5 px-3 text-xs text-brand-red">
            <X className="w-3.5 h-3.5" />
            Clear all
          </button>
        )}

        <span className="ml-auto text-xs text-[var(--text-muted)]">
          {resultCount} result{resultCount !== 1 ? 's' : ''}
        </span>
      </div>
    </div>
  );
}
