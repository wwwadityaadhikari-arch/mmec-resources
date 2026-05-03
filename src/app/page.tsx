import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import { BookOpen, FileText, GraduationCap, Search, Shield, ArrowRight, Download, Users, Library } from 'lucide-react';

const features = [
  {
    icon: FileText,
    title: 'Previous Year Papers',
    desc: 'Access end-term question papers from all previous years, organized by subject and semester.',
    color: 'text-blue-600',
    bg: 'bg-blue-50 dark:bg-blue-950',
  },
  {
    icon: BookOpen,
    title: 'Syllabi & Curricula',
    desc: 'Download the latest syllabus for every subject across all 8 semesters.',
    color: 'text-green-600',
    bg: 'bg-green-50 dark:bg-green-950',
  },
  {
    icon: GraduationCap,
    title: 'Mid-Semester Papers',
    desc: 'Prepare for internals with a full collection of mid-sem papers by semester.',
    color: 'text-amber-600',
    bg: 'bg-amber-50 dark:bg-amber-950',
  },
  {
    icon: Library,
    title: 'Lab Manuals & Notes',
    desc: 'Comprehensive lab manuals and handwritten/typed notes for practical subjects.',
    color: 'text-purple-600',
    bg: 'bg-purple-50 dark:bg-purple-950',
  },
];

const stats = [
  { value: '500+', label: 'Resources', icon: FileText },
  { value: '8', label: 'Semesters', icon: GraduationCap },
  { value: '10+', label: 'Branches', icon: BookOpen },
  { value: '1000+', label: 'Students Helped', icon: Users },
];

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-[var(--bg-primary)] pt-16 pb-24 px-4">
        {/* Background pattern */}
        <div className="absolute inset-0 opacity-5 dark:opacity-10 pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-red rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-brand-red rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        </div>

        <div className="relative max-w-5xl mx-auto text-center">
          {/* Logo */}
          <div className="flex justify-center mb-6 animate-fade-in">
            <div className="relative w-20 h-20 md:w-24 md:h-24">
              <Image src="/logo.webp" alt="MM University" fill className="object-contain drop-shadow-lg" priority />
            </div>
          </div>

          <div className="animate-fade-up">
            <p className="text-brand-red font-body font-semibold text-sm tracking-widest uppercase mb-3">
              Maharishi Markandeshwar Engineering College
            </p>
            <h1 className="font-display text-4xl md:text-6xl font-bold text-[var(--text-primary)] leading-tight mb-4">
              All Your Academic
              <br />
              <span className="text-brand-red">Resources, Simplified</span>
            </h1>
            <p className="text-[var(--text-secondary)] text-lg md:text-xl max-w-2xl mx-auto mb-8 font-body leading-relaxed">
              One platform for Previous Year Papers, Syllabi, Mid-Sem Papers, Lab Manuals, and Notes.
              Built for MMEC students, by MMEC students.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/resources" className="btn-primary text-base px-8 py-3">
                <Search className="w-5 h-5" />
                Browse Resources
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/resources?type=PYQ" className="btn-secondary text-base px-8 py-3">
                <Download className="w-5 h-5" />
                PYQ Papers
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-[var(--border)] bg-[var(--bg-card)] py-8">
        <div className="max-w-5xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map(({ value, label, icon: Icon }) => (
            <div key={label} className="text-center">
              <div className="flex justify-center mb-2">
                <Icon className="w-5 h-5 text-brand-red" />
              </div>
              <p className="font-display text-3xl font-bold text-[var(--text-primary)]">{value}</p>
              <p className="text-sm text-[var(--text-muted)] font-body">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="about" className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-brand-red font-semibold text-sm tracking-widest uppercase mb-2">What's Available</p>
            <h2 className="section-title">Everything You Need to Succeed</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {features.map(({ icon: Icon, title, desc, color, bg }) => (
              <div key={title} className="card card-hover p-6 flex gap-4">
                <div className={`flex-shrink-0 w-11 h-11 rounded-xl ${bg} flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div>
                  <h3 className="font-display font-semibold text-[var(--text-primary)] mb-1">{title}</h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-[var(--bg-secondary)]">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="section-title mb-4">Ready to Study Smarter?</h2>
          <p className="text-[var(--text-secondary)] mb-8 text-lg">
            Browse hundreds of resources organized by semester, subject, and type.
          </p>
          <Link href="/resources" className="btn-primary text-base px-10 py-3">
            <BookOpen className="w-5 h-5" />
            Explore All Resources
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--bg-card)] py-8 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-[var(--text-muted)]">
          <div className="flex items-center gap-3">
            <Image src="/logo.webp" alt="MM University" width={28} height={28} className="object-contain" />
            <span>MMEC Resources — Academic Resource Hub</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/resources" className="hover:text-[var(--text-primary)] transition-colors">Resources</Link>
            <Link href="/admin/login" className="hover:text-[var(--text-primary)] transition-colors flex items-center gap-1">
              <Shield className="w-3 h-3" /> Admin
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
