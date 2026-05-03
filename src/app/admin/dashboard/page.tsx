'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import {
  Plus, LogOut, RefreshCw, FileText, Download, Eye,
  BookOpen, GraduationCap, Library, BarChart3, Loader2,
  Shield, ArrowLeft, Trash2,
} from 'lucide-react';
import ResourceCard from '@/components/ResourceCard';
import AdminUploadModal from '@/components/AdminUploadModal';
import { Resource, EXAM_TYPES } from '@/types';
import toast from 'react-hot-toast';

interface Stats {
  total: number;
  totalDownloads: number;
  totalViews: number;
  byType: Record<string, number>;
}

export default function AdminDashboard() {
  const router = useRouter();
  const [resources, setResources] = useState<Resource[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [showUpload, setShowUpload] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('All');
  const [authChecked, setAuthChecked] = useState(false);

  // Auth check
  useEffect(() => {
    fetch('/api/auth').then(async (res) => {
      if (!res.ok) {
        toast.error('Please login first');
        router.push('/admin/login');
      } else {
        setAuthChecked(true);
      }
    });
  }, [router]);

  const fetchResources = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/resources?admin=true', {
        credentials: 'include',
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      const rs: Resource[] = data.resources || [];
      setResources(rs);

      // Compute stats
      const byType: Record<string, number> = {};
      let totalDownloads = 0;
      let totalViews = 0;
      rs.forEach((r) => {
        byType[r.exam_type] = (byType[r.exam_type] || 0) + 1;
        totalDownloads += r.downloads || 0;
        totalViews += r.views || 0;
      });
      setStats({ total: rs.length, totalDownloads, totalViews, byType });
    } catch (err: any) {
      toast.error(err.message || 'Failed to load resources');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authChecked) fetchResources();
  }, [authChecked, fetchResources]);

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this resource? This cannot be undone.')) return;
    try {
      const res = await fetch(`/api/resources/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success('Resource deleted');
      setResources((prev) => prev.filter((r) => r.id !== id));
    } catch (err: any) {
      toast.error(err.message || 'Delete failed');
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth', { method: 'DELETE' });
    toast.success('Logged out');
    router.push('/');
  };

  const tabs = ['All', ...EXAM_TYPES];
  const filtered =
    activeTab === 'All' ? resources : resources.filter((r) => r.exam_type === activeTab);

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand-red" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--bg-primary)]">
      {/* Admin top bar */}
      <header className="bg-brand-red text-white sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="w-5 h-5" />
            <span className="font-display font-bold text-sm">MMEC Admin Dashboard</span>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="flex items-center gap-1.5 text-white/80 hover:text-white text-xs px-3 py-1.5 rounded hover:bg-white/10 transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" />
              Public Site
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-white/80 hover:text-white text-xs px-3 py-1.5 rounded hover:bg-white/10 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total Resources', value: stats.total, icon: FileText, color: 'text-brand-red' },
              { label: 'Total Downloads', value: stats.totalDownloads, icon: Download, color: 'text-blue-600' },
              { label: 'Total Views', value: stats.totalViews, icon: Eye, color: 'text-green-600' },
              {
                label: 'Most Common',
                value: Object.entries(stats.byType).sort((a, b) => b[1] - a[1])[0]?.[0] || '-',
                icon: BarChart3,
                color: 'text-purple-600',
              },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card p-5">
                <div className="flex items-center gap-2 mb-2">
                  <Icon className={`w-4 h-4 ${color}`} />
                  <span className="text-xs text-[var(--text-muted)]">{label}</span>
                </div>
                <p className="font-display text-2xl font-bold text-[var(--text-primary)]">{value}</p>
              </div>
            ))}
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--text-primary)]">Manage Resources</h1>
            <p className="text-xs text-[var(--text-muted)]">{filtered.length} items</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={fetchResources} className="btn-ghost p-2.5" title="Refresh">
              <RefreshCw className="w-4 h-4" />
            </button>
            <button onClick={() => setShowUpload(true)} className="btn-primary">
              <Plus className="w-4 h-4" />
              Upload Resource
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6 overflow-x-auto pb-1 flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium font-body whitespace-nowrap transition-all ${
                activeTab === tab
                  ? 'bg-brand-red text-white shadow-sm'
                  : 'bg-[var(--bg-card)] text-[var(--text-secondary)] border border-[var(--border)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {tab}
              {tab !== 'All' && stats?.byType[tab] ? (
                <span className="ml-1.5 opacity-70 text-xs">({stats.byType[tab]})</span>
              ) : null}
            </button>
          ))}
        </div>

        {/* Resources grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-brand-red" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="card p-16 text-center">
            <BookOpen className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-4" />
            <p className="text-[var(--text-secondary)]">No resources yet. Upload your first one!</p>
            <button onClick={() => setShowUpload(true)} className="btn-primary mt-4">
              <Plus className="w-4 h-4" /> Upload Resource
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((r) => (
              <ResourceCard key={r.id} resource={r} isAdmin onDelete={handleDelete} />
            ))}
          </div>
        )}
      </main>

      {/* Upload modal */}
      {showUpload && (
        <AdminUploadModal
          onClose={() => setShowUpload(false)}
          onSuccess={fetchResources}
        />
      )}
    </div>
  );
}
