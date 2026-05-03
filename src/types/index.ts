export type ExamType = 'PYQ' | 'Mid-Sem' | 'Syllabus' | 'Lab-Manual' | 'Notes';

export type Semester = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface Resource {
  id: string;
  title: string;
  subject: string;
  subject_code?: string;
  semester: Semester;
  year?: number;
  exam_type: ExamType;
  branch?: string;
  file_url: string;
  file_name: string;
  file_size?: number;
  tags?: string[];
  views: number;
  downloads: number;
  uploaded_by?: string;
  created_at: string;
  updated_at: string;
}

export interface FilterState {
  search: string;
  semester: string;
  branch: string;
  exam_type: string;
  year: string;
  subject: string;
}

export interface AdminSession {
  authenticated: boolean;
  email: string;
}

export interface UploadFormData {
  title: string;
  subject: string;
  subject_code: string;
  semester: string;
  year: string;
  exam_type: ExamType;
  branch: string;
  tags: string;
  file: File | null;
}

export const BRANCHES = [
  'Computer Science & Engineering',
  'Information Technology',
  'Electronics & Communication',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Biotechnology',
] as const;

export const EXAM_TYPES: ExamType[] = ['PYQ', 'Mid-Sem', 'Syllabus', 'Lab-Manual', 'Notes'];

export const SEMESTERS: Semester[] = [1, 2, 3, 4, 5, 6, 7, 8];

export const YEARS = Array.from({ length: 10 }, (_, i) => new Date().getFullYear() - i);
