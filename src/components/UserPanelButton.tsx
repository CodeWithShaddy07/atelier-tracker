'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { logoutAction } from '@/app/auth-actions';

interface ProfileNavItem {
  label: string;
  href: string;
}

interface UserPanelButtonProps {
  user?: {
    name?: string | null;
    email?: string | null;
  } | null;
  resumeHref?: string;
  resumeLabel?: string;
  navLinks?: ProfileNavItem[];
}

const DEFAULT_NAV_LINKS: ProfileNavItem[] = [
  { label: 'Overview', href: '/#overview' },
  { label: 'Semester 3', href: '/#semester-3' },
  { label: 'Backlog', href: '/#backlog' },
];

export default function UserPanelButton({
  user,
  resumeHref = '/#semester-3',
  resumeLabel = 'Open Sem 3 Workspace',
  navLinks = DEFAULT_NAV_LINKS,
}: UserPanelButtonProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const safeEmail = user?.email ?? 'student@atelier.local';
  const displayName = user?.name || safeEmail.split('@')[0] || 'Student';
  const initials =
    displayName
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || 'ST';

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener('mousedown', handleOutsideClick);
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      {/* Top Navbar Profile Pill Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className="inline-flex items-center gap-2.5 rounded-full border border-[#DDD9C9] bg-[#FDFCF7] py-1 pl-1.5 pr-3.5 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#111111] font-mono text-[10px] font-bold text-[#F7F5EB]">
          {initials}
        </span>
        <span className="max-w-30 truncate">{displayName}</span>
      </button>

      {/* Anchored Floating Profile Popover */}
      {open && (
        <div className="absolute right-0 z-50 mt-2.5 w-72 overflow-hidden rounded-2xl border border-[#DDD9C9] bg-[#FDFCF7] text-[#111111] shadow-xl">
          {/* Top Identity Row */}
          <div className="flex items-center justify-between gap-3 border-b border-[#DDD9C9] p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#111111] font-mono text-xs font-bold text-[#F7F5EB]">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold leading-tight text-[#111111]">
                  {displayName}
                </p>
                <p className="mt-0.5 truncate font-mono text-[11px] text-[#57554E]">
                  {safeEmail}
                </p>
              </div>
            </div>

            <span className="shrink-0 rounded-full border border-[#DDD9C9] bg-[#F7F5EB] px-2 py-0.5 font-mono text-[10px] font-medium text-[#57554E]">
              Sem 3
            </span>
          </div>

          {/* Primary Quick-Action Button */}
          <div className="border-b border-[#DDD9C9] p-3">
            <Link
              href={resumeHref}
              onClick={() => setOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#111111] px-4 py-2 text-xs font-medium text-[#F7F5EB] transition-opacity hover:opacity-90"
            >
              <span>✦</span>
              <span>{resumeLabel}</span>
            </Link>
          </div>

          {/* Clean Navigation Menu List */}
          <div className="py-1.5">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between px-4 py-2.5 text-xs font-medium text-[#111111] transition-colors hover:bg-[#F7F5EB]"
              >
                <span>{item.label}</span>
                <span className="font-mono text-[11px] text-[#57554E]">→</span>
              </Link>
            ))}
          </div>

          {/* Sign Out Row */}
          <div className="border-t border-[#DDD9C9] p-1.5">
            <form action={logoutAction}>
              <button
                type="submit"
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-[#111111] transition-colors hover:bg-[#F7F5EB]"
              >
                <span className="font-mono text-xs text-[#57554E]">↪</span>
                <span>Sign out</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}