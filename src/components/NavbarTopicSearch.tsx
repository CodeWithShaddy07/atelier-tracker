'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';

export interface NavbarSearchTopic {
  id: string;
  title: string;
  unitNumber: number;
  unitTitle: string;
  subjectCode: string;
  subjectName: string;
  status: 'unstarted' | 'revision' | 'mastered';
  notesPreview: string;
}

interface NavbarTopicSearchProps {
  topics: NavbarSearchTopic[];
}

export default function NavbarTopicSearch({ topics }: NavbarTopicSearchProps) {
  const [query, setQuery] = useState('');
  const [revOnly, setRevOnly] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const wantsRev = revOnly || q === '[rev]' || q === 'rev';

    if (!q && !wantsRev) return [];

    return topics.filter((item) => {
      if (wantsRev && item.status !== 'revision') return false;
      if (!q || q === '[rev]' || q === 'rev') return true;

      return (
        item.title.toLowerCase().includes(q) ||
        item.subjectCode.toLowerCase().includes(q) ||
        item.subjectName.toLowerCase().includes(q) ||
        item.unitTitle.toLowerCase().includes(q) ||
        item.notesPreview.toLowerCase().includes(q)
      );
    });
  }, [topics, query, revOnly]);

  const showDropdown = open && (query.trim().length > 0 || revOnly);

  return (
    <div ref={wrapperRef} className="relative flex items-center">
      {/* Inline Navbar Search Input + [REV] Toggle */}
      <div className="flex items-center gap-1.5 rounded-full border border-[#DDD9C9] bg-[#FDFCF7] py-1 pl-3 pr-1.5 transition-colors focus-within:border-[#111111]">
        <span className="font-mono text-xs text-[#57554E]">⌕</span>
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          placeholder="Search topics..."
          className="w-28 bg-transparent text-xs text-[#111111] placeholder:text-[#57554E]/60 focus:w-44 focus:outline-none sm:w-36 sm:focus:w-52 transition-all"
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="rounded-full px-1 font-mono text-[10px] text-[#57554E] hover:text-[#111111]"
          >
            ✕
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            setRevOnly((prev) => !prev);
            setOpen(true);
          }}
          title="Filter flagged [REV] topics"
          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold transition-colors ${
            revOnly
              ? 'bg-[#111111] text-[#F7F5EB]'
              : 'bg-[#F7F5EB] text-[#57554E] hover:text-[#111111]'
          }`}
        >
          [REV]
        </button>
      </div>

      {/* Live Results Popover Below Navbar */}
      {showDropdown && (
        <div className="absolute right-0 top-full z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-[#DDD9C9] bg-[#FDFCF7] text-[#111111] shadow-xl sm:w-96">
          <div className="flex items-center justify-between border-b border-[#DDD9C9] bg-[#F7F5EB]/70 px-3.5 py-2 font-mono text-[10px] text-[#57554E]">
            <span>{revOnly ? 'FLAGGED [REV] TOPICS' : 'MATCHING TOPICS'}</span>
            <span>{matches.length} found</span>
          </div>

          <div className="max-h-80 divide-y divide-[#DDD9C9]/70 overflow-y-auto">
            {matches.length === 0 ? (
              <div className="px-4 py-6 text-center text-xs text-[#57554E]">
                No matching topics found.
              </div>
            ) : (
              matches.slice(0, 25).map((item) => (
                <Link
                  key={item.id}
                  href={`/subject/${encodeURIComponent(item.subjectCode)}?unit=${item.unitNumber}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors hover:bg-[#F7F5EB]"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 font-mono text-[10px]">
                      <span className="rounded bg-[#F7F5EB] px-1.5 py-0.5 font-semibold text-[#111111] border border-[#DDD9C9]">
                        {item.subjectCode} • U{item.unitNumber}
                      </span>
                      {item.status === 'revision' && (
                        <span className="rounded bg-[#111111] px-1.5 py-0.5 text-[#F7F5EB]">
                          [REV]
                        </span>
                      )}
                      {item.status === 'mastered' && (
                        <span className="text-[#57554E]">✓</span>
                      )}
                    </div>
                    <p className="mt-1 truncate text-xs font-medium text-[#111111]">
                      {item.title}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] text-[#57554E]">
                    →
                  </span>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}