'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import Navbar from '@/components/Navbar';
import ResourceCard from '@/components/ResourceCard';
import FilterBar from '@/components/FilterBar';
import { Resource, FilterState } from '@/types';
import { Loader2, BookOpen, AlertCircle } from 'lucide-react';

const SKELETON_COUNT = 6;

function SkeletonCard() {
  return (
    <div className="card p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="skeleton w-10 h-10 rounded-lg" />
        <div className="flex-1 space-y-2">
          <div className="skeleton h-4 rounded w-3/4" />
          <div className="skeleton h-3 rounded w-1/2" />
        </div>
      </div>
      <div className="flex gap-2">
        <div className="skeleton h-6 rounded-full w-16" />
        <div className="skeleton h-6 rounded-full w-12" />
        <div className="skeleton h-6 rounded-full w-14" />
      </div>
      <div className="pt-3 border-t border-[var(--border)] flex justify-between">
        <div className="skeleton h-4 rounded w-20" />
        <div className="skeleton h-7 rounded-lg w-28" />
      </div>
    </div>
  );
}

export default function ResourcesPage() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState<FilterState>({
    search: '',
    semester: '',
    branch: '',
    exam_type: '',
    year: '',
    subject: '',
  });

  const fetchResources = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/resources');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load');
      setResources(data.resources || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchResources();
  }, [fetchResources]);

  // Client-side filtering
  const filtered = useMemo(() => {
    return resources.filter((r) => {
      const q = filters.search.toLowerCase();
      if (q && !r.title.toLowerCase().includes(q) &&
          !r.subject.toLowerCase().includes(q) &&
          !(r.subject_code?.toLowerCase().includes(q)) &&
          !(r.tags?.some(t => t.toLowerCase().includes(q)))) {
        return false;
      }
      if (filters.semester && String(r.semester) !== filters.semester) return false;
      if (filters.branch && r.branch !== filters.branch) return false;
      if (filters.exam_type && r.exam_type !== filters.exam_type) return false;
      if (filters.year && r.year !== Number(filters.year)) return false;
      return true;
    });
  }, [resources, filters]);

  // Group by exam type for organized display
  const grouped = useMemo(() => {
    if (filters.search || filters.exam_type) return null; // Show flat when filtering
    const groups: Record<string, Resource[]> = {};
    filtered.forEach((r) => {
      const key = r.exam_type;
      if (!groups[key]) groups[key] = [];
      groups[key].push(r);
    });
    return groups;
  }, [filtered, filters]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <p className="text-brand-red font-semibold text-xs tracking-widest uppercase mb-1">
            MMEC Academic Library
          </p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[var(--text-primary)] mb-2">
            Browse Resources
          </h1>
          <p className="text-[var(--text-secondary)] text-sm">
            Search and filter through all available study materials
          </p>
        </div>

        {/* Filter bar */}
        <div className="mb-6">
          <FilterBar
            filters={filters}
            onChange={setFilters}
            resultCount={filtered.length}
          />
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: SKELETON_COUNT }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="card p-12 text-center">
            <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
            <p className="text-[var(--text-secondary)] mb-4">{error}</p>
            <button onClick={fetchResources} className="btn-primary">Retry</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="card p-16 text-center">
            <BookOpen className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4" />
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)] mb-2">
              No resources found
            </h3>
            <p className="text-[var(--text-secondary)] text-sm">
              Try adjusting your search or filters
            </p>
          </div>
        ) : grouped ? (
          // Grouped view
          <div className="space-y-10">
            {Object.entries(grouped).map(([type, items]) => (
              <section key={type}>
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">{type}</h2>
                  <span className="badge bg-[var(--bg-secondary)] text-[var(--text-muted)] text-xs">
                    {items.length}
                  </span>
                  <div className="flex-1 h-px bg-[var(--border)]" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((r) => (
                    <ResourceCard key={r.id} resource={r} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        ) : (
          // Flat view when searching
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((r) => (
              <ResourceCard key={r.id} resource={r} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
