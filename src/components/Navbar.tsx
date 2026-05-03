'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import { Moon, Sun, BookOpen, Menu, X, Shield } from 'lucide-react';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/resources', label: 'Resources' },
  { href: '/#about', label: 'About' },
];

export default function Navbar() {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setMounted(true);
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'shadow-[var(--shadow-md)] backdrop-blur-md bg-[var(--bg-primary)]/95'
          : 'bg-[var(--bg-primary)]'
      }`}
    >
      {/* University banner strip */}
      <div className="bg-brand-red text-white text-center py-1 text-xs font-body tracking-wide hidden md:block">
        Maharishi Markandeshwar (Deemed to be University) — Mullana-Ambala, Haryana
      </div>

      <nav className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="relative w-10 h-10 flex-shrink-0">
            <Image
              src="/logo.webp"
              alt="MM University Logo"
              fill
              className="object-contain"
              priority
            />
          </div>
          <div className="hidden sm:block">
            <p className="font-display font-bold text-brand-red text-sm leading-tight">
              MMEC Resources
            </p>
            <p className="font-body text-[var(--text-muted)] text-xs">
              Academic Resource Hub
            </p>
          </div>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-4 py-2 rounded-lg text-sm font-medium font-body transition-all duration-200 ${
                pathname === link.href
                  ? 'bg-brand-red/10 text-brand-red'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {/* Theme toggle */}
          {mounted && (
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="btn-ghost p-2"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          )}

          <Link href="/resources" className="btn-primary hidden sm:inline-flex">
            <BookOpen className="w-4 h-4" />
            Browse Resources
          </Link>

          <Link
            href="/admin/login"
            className="btn-ghost p-2 hidden md:flex"
            title="Admin Login"
          >
            <Shield className="w-4 h-4" />
          </Link>

          {/* Mobile menu button */}
          <button
            className="btn-ghost p-2 md:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-[var(--bg-card)] border-t border-[var(--border)] px-4 py-3 space-y-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={`block px-4 py-2.5 rounded-lg text-sm font-medium font-body transition-all ${
                pathname === link.href
                  ? 'bg-brand-red/10 text-brand-red'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {link.label}
            </Link>
          ))}
          <Link
            href="/resources"
            onClick={() => setMenuOpen(false)}
            className="btn-primary w-full justify-center mt-2"
          >
            <BookOpen className="w-4 h-4" />
            Browse Resources
          </Link>
          <Link
            href="/admin/login"
            onClick={() => setMenuOpen(false)}
            className="btn-ghost w-full justify-center"
          >
            <Shield className="w-4 h-4" />
            Admin Login
          </Link>
        </div>
      )}
    </header>
  );
}
