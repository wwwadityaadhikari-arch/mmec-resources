'use client';

import { useState, useRef } from 'react';
import { X, Upload, FileText, Loader2 } from 'lucide-react';
import { BRANCHES, EXAM_TYPES, SEMESTERS, YEARS, UploadFormData, ExamType } from '@/types';
import toast from 'react-hot-toast';

interface AdminUploadModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

const DEFAULT_FORM: UploadFormData = {
  title: '',
  subject: '',
  subject_code: '',
  semester: '',
  year: '',
  exam_type: 'PYQ',
  branch: '',
  tags: '',
  file: null,
};

export default function AdminUploadModal({ onClose, onSuccess }: AdminUploadModalProps) {
  const [form, setForm] = useState<UploadFormData>(DEFAULT_FORM);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const update = (key: keyof UploadFormData, value: string | File | null) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleFile = (file: File) => {
    if (file.size > 50 * 1024 * 1024) {
      toast.error('File size must be under 50MB');
      return;
    }
    update('file', file);
    if (!form.title) {
      update('title', file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '));
    }
  };

  const handleSubmit = async () => {
    if (!form.title || !form.subject || !form.semester || !form.exam_type || !form.file) {
      toast.error('Please fill in all required fields and select a file');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, val]) => {
        if (val !== null && val !== undefined) {
          formData.append(key, val instanceof File ? val : String(val));
        }
      });

      const res = await fetch('/api/resources', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Upload failed');

      toast.success('Resource uploaded successfully!');
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="card w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-up">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
          <div>
            <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
              Upload Resource
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Add a new academic resource to the platform
            </p>
          </div>
          <button onClick={onClose} className="btn-ghost p-2">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="p-6 space-y-5">
          {/* File dropzone */}
          <div>
            <label className="label">File * (PDF, DOC, DOCX — max 50MB)</label>
            <div
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                const file = e.dataTransfer.files[0];
                if (file) handleFile(file);
              }}
              className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
                dragOver
                  ? 'border-brand-red bg-brand-red/5'
                  : form.file
                  ? 'border-green-400 bg-green-50 dark:bg-green-950/30'
                  : 'border-[var(--border)] hover:border-brand-red/50 hover:bg-[var(--bg-secondary)]'
              }`}
            >
              {form.file ? (
                <div className="flex items-center justify-center gap-3">
                  <FileText className="w-8 h-8 text-green-500" />
                  <div className="text-left">
                    <p className="font-medium text-[var(--text-primary)] text-sm">{form.file.name}</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {(form.file.size / (1024 * 1024)).toFixed(2)} MB
                    </p>
                  </div>
                </div>
              ) : (
                <div>
                  <Upload className="w-8 h-8 text-[var(--text-muted)] mx-auto mb-2" />
                  <p className="text-sm text-[var(--text-secondary)]">
                    Drop your file here or <span className="text-brand-red font-medium">click to browse</span>
                  </p>
                </div>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
          </div>

          {/* Title */}
          <div>
            <label className="label">Title *</label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="e.g. Data Structures End-Term 2023"
              className="input"
            />
          </div>

          {/* Subject + Code */}
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <label className="label">Subject *</label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => update('subject', e.target.value)}
                placeholder="e.g. Data Structures & Algorithms"
                className="input"
              />
            </div>
            <div>
              <label className="label">Subject Code</label>
              <input
                type="text"
                value={form.subject_code}
                onChange={(e) => update('subject_code', e.target.value)}
                placeholder="e.g. CS301"
                className="input font-mono"
              />
            </div>
          </div>

          {/* Semester, Type, Year */}
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label">Semester *</label>
              <select
                value={form.semester}
                onChange={(e) => update('semester', e.target.value)}
                className="input cursor-pointer"
              >
                <option value="">Select...</option>
                {SEMESTERS.map((s) => (
                  <option key={s} value={s}>Semester {s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Exam Type *</label>
              <select
                value={form.exam_type}
                onChange={(e) => update('exam_type', e.target.value as ExamType)}
                className="input cursor-pointer"
              >
                {EXAM_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label">Year</label>
              <select
                value={form.year}
                onChange={(e) => update('year', e.target.value)}
                className="input cursor-pointer"
              >
                <option value="">Select...</option>
                {YEARS.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Branch */}
          <div>
            <label className="label">Branch</label>
            <select
              value={form.branch}
              onChange={(e) => update('branch', e.target.value)}
              className="input cursor-pointer"
            >
              <option value="">All Branches / General</option>
              {BRANCHES.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          {/* Tags */}
          <div>
            <label className="label">Tags (comma separated)</label>
            <input
              type="text"
              value={form.tags}
              onChange={(e) => update('tags', e.target.value)}
              placeholder="e.g. important, repeated, unit-1"
              className="input"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 p-6 border-t border-[var(--border)]">
          <button onClick={onClose} disabled={uploading} className="btn-secondary">
            Cancel
          </button>
          <button onClick={handleSubmit} disabled={uploading} className="btn-primary">
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4" />
                Upload Resource
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
