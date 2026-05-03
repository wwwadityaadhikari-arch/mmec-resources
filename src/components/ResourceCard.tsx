'use client';

import { useState } from 'react';
import { FileText, Download, Eye, ExternalLink, Calendar, BookOpen, Tag } from 'lucide-react';
import { Resource } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

const TYPE_CONFIG: Record<string, { color: string; bg: string; label: string }> = {
  PYQ: { color: 'text-blue-700 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-950', label: 'PYQ' },
  'Mid-Sem': { color: 'text-amber-700 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950', label: 'Mid-Sem' },
  Syllabus: { color: 'text-green-700 dark:text-green-400', bg: 'bg-green-50 dark:bg-green-950', label: 'Syllabus' },
  'Lab-Manual': { color: 'text-purple-700 dark:text-purple-400', bg: 'bg-purple-50 dark:bg-purple-950', label: 'Lab Manual' },
  Notes: { color: 'text-rose-700 dark:text-rose-400', bg: 'bg-rose-50 dark:bg-rose-950', label: 'Notes' },
};

interface ResourceCardProps {
  resource: Resource;
  onDelete?: (id: string) => void;
  isAdmin?: boolean;
}

export default function ResourceCard({ resource, onDelete, isAdmin }: ResourceCardProps) {
  const [loading, setLoading] = useState(false);
  const typeConfig = TYPE_CONFIG[resource.exam_type] || TYPE_CONFIG['Notes'];

  const handleDownload = async () => {
    setLoading(true);
    try {
      // Track download
      await fetch(`/api/resources/${resource.id}/track`, {
        method: 'POST',
        body: JSON.stringify({ type: 'download' }),
      }).catch(() => {});

      // Open file
      window.open(resource.file_url, '_blank');
      toast.success('Opening file...');
    } catch {
      toast.error('Failed to open file');
    } finally {
      setLoading(false);
    }
  };

  const handleView = async () => {
    await fetch(`/api/resources/${resource.id}/track`, {
      method: 'POST',
      body: JSON.stringify({ type: 'view' }),
    }).catch(() => {});
    window.open(resource.file_url, '_blank');
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return null;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="card card-hover group flex flex-col p-5 gap-4">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-brand-red/10 flex items-center justify-center">
          <FileText className="w-5 h-5 text-brand-red" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="font-display font-semibold text-[var(--text-primary)] text-base leading-tight line-clamp-2 group-hover:text-brand-red transition-colors">
            {resource.title}
          </h3>
          <p className="text-xs text-[var(--text-muted)] font-mono mt-0.5">
            {resource.subject_code && `${resource.subject_code} · `}{resource.subject}
          </p>
        </div>
      </div>

      {/* Badges */}
      <div className="flex flex-wrap gap-2">
        <span className={`badge ${typeConfig.bg} ${typeConfig.color} font-medium`}>
          {typeConfig.label}
        </span>
        <span className="badge bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
          Sem {resource.semester}
        </span>
        {resource.year && (
          <span className="badge bg-[var(--bg-secondary)] text-[var(--text-secondary)]">
            <Calendar className="w-3 h-3 mr-1" />
            {resource.year}
          </span>
        )}
        {resource.branch && (
          <span className="badge bg-[var(--bg-secondary)] text-[var(--text-secondary)] truncate max-w-[120px]" title={resource.branch}>
            {resource.branch.split(' ').map(w => w[0]).join('').slice(0,4)}
          </span>
        )}
      </div>

      {/* Tags */}
      {resource.tags && resource.tags.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          <Tag className="w-3 h-3 text-[var(--text-muted)]" />
          {resource.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="text-xs text-[var(--text-muted)] bg-[var(--bg-secondary)] px-2 py-0.5 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="mt-auto pt-3 border-t border-[var(--border)] flex items-center justify-between">
        <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
          <span className="flex items-center gap-1">
            <Eye className="w-3 h-3" /> {resource.views}
          </span>
          <span className="flex items-center gap-1">
            <Download className="w-3 h-3" /> {resource.downloads}
          </span>
          {formatFileSize(resource.file_size) && (
            <span>{formatFileSize(resource.file_size)}</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {isAdmin && onDelete && (
            <button
              onClick={() => onDelete(resource.id)}
              className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded hover:bg-red-50 dark:hover:bg-red-950 transition-colors"
            >
              Delete
            </button>
          )}
          <button
            onClick={handleView}
            className="btn-ghost py-1.5 px-3 text-xs"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View
          </button>
          <button
            onClick={handleDownload}
            disabled={loading}
            className="btn-primary py-1.5 px-3 text-xs"
          >
            <Download className="w-3.5 h-3.5" />
            {loading ? 'Opening...' : 'Download'}
          </button>
        </div>
      </div>
    </div>
  );
}
