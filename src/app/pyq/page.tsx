import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import UserPanelButton from '@/components/UserPanelButton';
import NavbarTopicSearch, {
  type NavbarSearchTopic,
} from '@/components/NavbarTopicSearch';
import {
  addPyqAction,
  deletePyqAction,
  seedHighYieldPyqsAction,
  togglePyqSolvedAction,
  updatePyqNotesAction,
} from '@/app/pyq/actions';

interface PyqPageProps {
  searchParams: Promise<{
    subject?: string;
    marks?: string;
    unit?: string;
    q?: string;
  }>;
}

async function AuthenticatedPyqContent({ searchParams }: PyqPageProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  const params = await searchParams;
  const selectedSubject = params.subject || 'ALL';
  const selectedMarks = params.marks || 'ALL';
  const selectedUnit = params.unit || 'ALL';
  const keyword = (params.q || '').trim();

  const [subjects, allUserPyqs] = await Promise.all([
    prisma.subject.findMany({
      where: { userId: user.id },
      include: {
        units: {
          orderBy: { unitNumber: 'asc' },
          include: {
            topics: {
              orderBy: { orderIndex: 'asc' },
            },
          },
        },
      },
      orderBy: { code: 'asc' },
    }),
    prisma.pyqEntry.findMany({
      where: { userId: user.id },
      orderBy: [{ solved: 'asc' }, { createdAt: 'desc' }],
    }),
  ]);

  const filteredPyqs = allUserPyqs.filter((item) => {
    if (selectedSubject !== 'ALL' && item.subjectCode !== selectedSubject) {
      return false;
    }
    if (selectedMarks !== 'ALL' && item.marks !== selectedMarks) {
      return false;
    }
    if (selectedUnit !== 'ALL' && String(item.unitNumber) !== selectedUnit) {
      return false;
    }
    if (keyword) {
      const q = keyword.toLowerCase();
      const match =
        item.question.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q) ||
        item.subjectCode.toLowerCase().includes(q) ||
        item.examSession.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  const solvedCount = allUserPyqs.filter((p) => p.solved).length;

  const navbarTopics: NavbarSearchTopic[] = subjects.flatMap((subject) =>
    subject.units.flatMap((unit) =>
      unit.topics.map((topic) => ({
        id: topic.id,
        title: topic.title,
        unitNumber: unit.unitNumber,
        unitTitle: unit.title,
        subjectCode: subject.code,
        subjectName: subject.name,
        status: topic.completed
          ? 'mastered'
          : topic.notes.startsWith('[REV]')
          ? 'revision'
          : 'unstarted',
        notesPreview: topic.notes.replace(/^\[REV\]\s*/, ''),
      }))
    )
  );

  const buildFilterHref = (overrides: {
    subject?: string;
    marks?: string;
    unit?: string;
  }) => {
    const nextSubject = overrides.subject ?? selectedSubject;
    const nextMarks = overrides.marks ?? selectedMarks;
    const nextUnit = overrides.unit ?? selectedUnit;
    const query = new URLSearchParams();
    if (nextSubject !== 'ALL') query.set('subject', nextSubject);
    if (nextMarks !== 'ALL') query.set('marks', nextMarks);
    if (nextUnit !== 'ALL') query.set('unit', nextUnit);
    if (keyword) query.set('q', keyword);
    const qs = query.toString();
    return qs ? `/pyq?${qs}` : '/pyq';
  };

  return (
    <div className="min-h-screen bg-[#F7F5EB] text-[#111111]">
      <header className="sticky top-0 z-40 border-b border-[#DDD9C9] bg-[#F7F5EB]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link
            href="/"
            className="shrink-0 text-base font-semibold tracking-tight text-[#111111]"
          >
            Atelier Study Tracker
          </Link>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[#57554E] lg:flex">
            <Link href="/" className="transition-colors hover:text-[#111111]">
              Overview
            </Link>
            <Link
              href="/#semester-3"
              className="transition-colors hover:text-[#111111]"
            >
              Semester 3
            </Link>
            <Link
              href="/#backlog"
              className="transition-colors hover:text-[#111111]"
            >
              Backlog
            </Link>
            <Link
              href="/pyq"
              className="border-b border-[#111111] pb-0.5 text-[#111111]"
            >
              PYQ Vault
            </Link>
          </nav>

          <div className="flex items-center gap-2.5">
            <NavbarTopicSearch topics={navbarTopics} />
            <UserPanelButton
              user={{ name: user.name, email: user.email }}
              resumeHref="/pyq"
              resumeLabel="AKTU PYQ Vault"
              navLinks={[
                { label: 'Overview', href: '/' },
                { label: 'Semester 3', href: '/#semester-3' },
                { label: 'Backlog', href: '/#backlog' },
                { label: 'PYQ Vault', href: '/pyq' },
              ]}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="rounded-full border border-[#DDD9C9] bg-[#FDFCF7] px-3 py-1 font-mono text-[11px] text-[#57554E]">
              AKTU Exam Archive
            </span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111]">
              PYQ &amp; High-Yield Question Vault
            </h1>
            <p className="mt-1 text-xs text-[#57554E]">
              Repeated 7-mark derivations, 2-mark definitions, answer outlines, and Quantum/PDF links organized by subject and unit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <form action={seedHighYieldPyqsAction}>
              <button
                type="submit"
                className="rounded-full border border-[#111111] bg-[#FDFCF7] px-4 py-2 font-mono text-xs font-medium text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F7F5EB]"
              >
                + Load AKTU Sem 3 PYQs
              </button>
            </form>

            <div className="rounded-full border border-[#DDD9C9] bg-[#FDFCF7] px-4 py-2 font-mono text-xs">
              <span className="font-bold text-[#111111]">
                {solvedCount}/{allUserPyqs.length}
              </span>{' '}
              <span className="text-[#57554E]">Practiced</span>
            </div>
          </div>
        </div>

        <form
          action={addPyqAction}
          className="mt-8 rounded-3xl border border-[#DDD9C9] bg-[#FDFCF7] p-6"
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57554E]">
            Add New PYQ Entry
          </p>

          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            <select
              name="subjectCode"
              required
              defaultValue={subjects[0]?.code}
              className="rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3 py-2 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              {subjects.map((sub) => (
                <option key={sub.code} value={sub.code}>
                  {sub.code} — {sub.name}
                </option>
              ))}
            </select>

            <select
              name="unitNumber"
              defaultValue="1"
              className="rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3 py-2 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              {[1, 2, 3, 4, 5].map((u) => (
                <option key={u} value={u}>
                  Unit {u}
                </option>
              ))}
            </select>

            <select
              name="marks"
              defaultValue="7M"
              className="rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3 py-2 text-xs font-medium text-[#111111] focus:border-[#111111] focus:outline-none"
            >
              <option value="2M">2 Marks (Section A)</option>
              <option value="7M">7 Marks (Section B/C)</option>
              <option value="10M">10 Marks (Long)</option>
            </select>

            <input
              name="examSession"
              type="text"
              defaultValue="2024-25"
              placeholder="Session e.g. 2023-24"
              className="rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3 py-2 font-mono text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <input
              name="question"
              type="text"
              required
              placeholder="Question statement (e.g. Construct an AVL tree by inserting...)"
              className="rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3.5 py-2.5 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            />

            <input
              name="notes"
              type="text"
              placeholder="Key formula / answer outline (optional)"
              className="rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3.5 py-2.5 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <input
              name="solutionUrl"
              type="url"
              placeholder="Quantum / PDF / YouTube solution URL (optional)"
              className="min-w-0 flex-1 rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3.5 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-[#111111] px-5 py-2 text-xs font-medium text-[#F7F5EB] transition-opacity hover:opacity-90"
            >
              Save to Vault
            </button>
          </div>
        </form>

        <div className="mt-8 space-y-3 rounded-2xl border border-[#DDD9C9] bg-[#FDFCF7] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={buildFilterHref({ subject: 'ALL' })}
                className={`rounded-full px-3 py-1 font-mono text-xs ${
                  selectedSubject === 'ALL'
                    ? 'bg-[#111111] text-[#F7F5EB]'
                    : 'border border-[#DDD9C9] bg-[#F7F5EB]/60 text-[#57554E] hover:text-[#111111]'
                }`}
              >
                All Subjects
              </Link>
              {subjects.map((sub) => (
                <Link
                  key={sub.code}
                  href={buildFilterHref({ subject: sub.code })}
                  className={`rounded-full px-3 py-1 font-mono text-xs ${
                    selectedSubject === sub.code
                      ? 'bg-[#111111] text-[#F7F5EB]'
                      : 'border border-[#DDD9C9] bg-[#F7F5EB]/60 text-[#57554E] hover:text-[#111111]'
                  }`}
                >
                  {sub.code}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              {(['ALL', '2M', '7M', '10M'] as const).map((m) => (
                <Link
                  key={m}
                  href={buildFilterHref({ marks: m })}
                  className={`rounded-full px-3 py-1 font-mono text-xs ${
                    selectedMarks === m
                      ? 'bg-[#111111] text-[#F7F5EB]'
                      : 'border border-[#DDD9C9] bg-[#F7F5EB]/60 text-[#57554E] hover:text-[#111111]'
                  }`}
                >
                  {m === 'ALL' ? 'All Marks' : m}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DDD9C9]/70 pt-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['ALL', '1', '2', '3', '4', '5'] as const).map((u) => (
                <Link
                  key={u}
                  href={buildFilterHref({ unit: u })}
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] ${
                    selectedUnit === u
                      ? 'bg-[#111111] text-[#F7F5EB]'
                      : 'border border-[#DDD9C9] bg-[#F7F5EB]/60 text-[#57554E] hover:text-[#111111]'
                  }`}
                >
                  {u === 'ALL' ? 'All Units' : `Unit ${u}`}
                </Link>
              ))}
            </div>

            <form method="GET" action="/pyq" className="flex items-center gap-1.5">
              {selectedSubject !== 'ALL' && (
                <input type="hidden" name="subject" value={selectedSubject} />
              )}
              {selectedMarks !== 'ALL' && (
                <input type="hidden" name="marks" value={selectedMarks} />
              )}
              {selectedUnit !== 'ALL' && (
                <input type="hidden" name="unit" value={selectedUnit} />
              )}
              <input
                type="text"
                name="q"
                defaultValue={keyword}
                placeholder="Filter PYQ keywords..."
                className="w-44 rounded-full border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3 py-1 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full border border-[#DDD9C9] bg-[#F7F5EB] px-3 py-1 font-mono text-[11px] text-[#111111] hover:border-[#111111]"
              >
                Filter
              </button>
            </form>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {filteredPyqs.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-[#DDD9C9] bg-[#FDFCF7]/60 p-12 text-center">
              <p className="text-xs text-[#57554E]">
                No PYQs match this filter yet. Click{' '}
                <strong className="text-[#111111]">+ Load AKTU Sem 3 PYQs</strong>{' '}
                above to populate repeated questions or add your own.
              </p>
            </div>
          ) : (
            filteredPyqs.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl border border-[#DDD9C9] bg-[#FDFCF7] p-5 transition-opacity ${
                  item.solved ? 'opacity-70' : ''
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                      <Link
                        href={`/subject/${encodeURIComponent(item.subjectCode)}?unit=${item.unitNumber}`}
                        className="rounded-full bg-[#111111] px-2.5 py-0.5 font-semibold text-[#F7F5EB] hover:opacity-85"
                      >
                        {item.subjectCode} • Unit {item.unitNumber}
                      </Link>
                      <span className="rounded-full border border-[#DDD9C9] bg-[#F7F5EB] px-2.5 py-0.5 font-semibold text-[#111111]">
                        {item.marks}
                      </span>
                      <span className="text-[#57554E]">
                        AKTU {item.examSession}
                      </span>
                    </div>

                    <p
                      className={`mt-2.5 text-sm font-medium leading-relaxed text-[#111111] ${
                        item.solved ? 'line-through' : ''
                      }`}
                    >
                      {item.question}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {item.solutionUrl && (
                      <a
                        href={item.solutionUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-full border border-[#DDD9C9] bg-[#F7F5EB] px-3 py-1.5 font-mono text-[11px] font-medium text-[#111111] hover:border-[#111111]"
                      >
                        Solution ↗
                      </a>
                    )}

                    <form
                      action={async () => {
                        'use server';
                        await togglePyqSolvedAction(item.id, !item.solved);
                      }}
                    >
                      <button
                        type="submit"
                        className={`rounded-full px-3 py-1.5 font-mono text-[11px] font-medium transition-colors ${
                          item.solved
                            ? 'bg-[#111111] text-[#F7F5EB]'
                            : 'border border-[#DDD9C9] bg-[#FDFCF7] text-[#111111] hover:border-[#111111]'
                        }`}
                      >
                        {item.solved ? '✓ Solved' : 'Mark Solved'}
                      </button>
                    </form>

                    <form
                      action={async () => {
                        'use server';
                        await deletePyqAction(item.id);
                      }}
                    >
                      <button
                        type="submit"
                        title="Delete question"
                        className="rounded-full border border-[#DDD9C9] px-2.5 py-1.5 font-mono text-[11px] text-[#57554E] hover:border-[#111111] hover:text-[#111111]"
                      >
                        ✕
                      </button>
                    </form>
                  </div>
                </div>

                <form
                  action={updatePyqNotesAction}
                  className="mt-3.5 flex items-center gap-2 border-t border-[#DDD9C9]/60 pt-3"
                >
                  <input type="hidden" name="id" value={item.id} />
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-[#57554E]">
                    Hint / Key:
                  </span>
                  <input
                    type="text"
                    name="notes"
                    defaultValue={item.notes}
                    placeholder="Add formula, key steps, or Quantum page number..."
                    className="min-w-0 flex-1 rounded-lg border border-transparent bg-[#F7F5EB]/70 px-2.5 py-1 font-mono text-xs text-[#111111] focus:border-[#DDD9C9] focus:bg-[#FDFCF7] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-lg border border-[#DDD9C9] bg-[#F7F5EB] px-2.5 py-1 font-mono text-[10px] font-medium text-[#111111] hover:border-[#111111]"
                  >
                    Save
                  </button>
                </form>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}

export default function PyqVaultPage({ searchParams }: PyqPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F5EB] font-mono text-xs text-[#57554E]">
          Loading AKTU PYQ Vault...
        </div>
      }
    >
      <AuthenticatedPyqContent searchParams={searchParams} />
    </Suspense>
  );
}