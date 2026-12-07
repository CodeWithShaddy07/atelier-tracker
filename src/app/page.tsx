import { Suspense } from 'react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { getAdminUser } from '@/lib/admin';
import UserPanelButton from '@/components/UserPanelButton';
import NavbarTopicSearch, {
  type NavbarSearchTopic,
} from '@/components/NavbarTopicSearch';

const REVISION_TAG = '[REV]';

function isTopicRevision(notes: string) {
  return notes.startsWith(REVISION_TAG);
}

async function getSubjectsForUser(userId: string) {
  return prisma.subject.findMany({
    where: { userId },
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
    orderBy: [{ isBacklog: 'asc' }, { code: 'asc' }],
  });
}

async function AuthenticatedDashboard() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  const [subjects, adminUser] = await Promise.all([
    getSubjectsForUser(user.id),
    getAdminUser(),
  ]);
  const isAdmin = Boolean(adminUser);

  const regularSubjects = subjects.filter((s) => !s.isBacklog);
  const backlogSubjects = subjects.filter((s) => s.isBacklog);

  const allTopics = subjects.flatMap((s) => s.units.flatMap((u) => u.topics));
  const totalTopics = allTopics.length;
  const masteredTopics = allTopics.filter((t) => t.completed).length;
  const revisionTopics = allTopics.filter(
    (t) => !t.completed && isTopicRevision(t.notes)
  ).length;
  const overallPercent =
    totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0;

  const totalCredits = regularSubjects.reduce((sum, s) => sum + s.credits, 0);

  const nextSubject =
    regularSubjects.find((s) =>
      s.units.some((u) => u.topics.some((t) => !t.completed))
    ) ?? regularSubjects[0];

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
          : isTopicRevision(topic.notes)
          ? 'revision'
          : 'unstarted',
        notesPreview: topic.notes.replace(/^\[REV\]\s*/, ''),
      }))
    )
  );

  return (
    <div className="min-h-screen bg-[#F7F5EB] text-[#111111]">
      {/* Sticky Cream & Ink Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#DDD9C9] bg-[#F7F5EB]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <Link
            href="/"
            className="shrink-0 text-base font-semibold tracking-tight text-[#111111]"
          >
            Atelier Study Tracker
          </Link>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[#57554E] lg:flex">
            <a
              href="#overview"
              className="border-b border-[#111111] pb-0.5 text-[#111111]"
            >
              Overview
            </a>
            <a
              href="#semester-3"
              className="transition-colors hover:text-[#111111]"
            >
              Semester 3
            </a>
            <a
              href="#backlog"
              className="transition-colors hover:text-[#111111]"
            >
              Backlog
            </a>
            <Link
              href="/pyq"
              className="transition-colors hover:text-[#111111]"
            >
              PYQ Vault
            </Link>
            {isAdmin && (
              <Link
                href="/admin"
                className="rounded-full border border-[#111111] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#111111] transition-colors hover:bg-[#111111] hover:text-[#F7F5EB]"
              >
                Admin
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2.5">
            <NavbarTopicSearch topics={navbarTopics} />
            <UserPanelButton
              user={{ name: user.name, email: user.email }}
              resumeHref={
                nextSubject
                  ? `/subject/${encodeURIComponent(nextSubject.code)}`
                  : '/#semester-3'
              }
              resumeLabel={
                nextSubject
                  ? `Resume ${nextSubject.code}`
                  : 'Open Sem 3 Workspace'
              }
              navLinks={[
                { label: 'Overview', href: '#overview' },
                { label: 'Semester 3', href: '#semester-3' },
                { label: 'Backlog', href: '#backlog' },
                { label: 'PYQ Vault', href: '/pyq' },
                ...(isAdmin ? [{ label: 'Admin Panel', href: '/admin' }] : []),
              ]}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-12">
        {/* Hero Section */}
        <section className="max-w-2xl">
          <h1 className="text-4xl font-semibold tracking-tight text-[#111111] sm:text-5xl">
            Minimalist Syllabus
            <span className="mt-1 block font-normal text-[#57554E]">
              for AKTU B.Tech AI
            </span>
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#57554E]">
            Unit-by-unit video lectures, syllabus checklists, and backlog
            recovery organized in clean archival folder drawers.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            {nextSubject && (
              <Link
                href={`/subject/${encodeURIComponent(nextSubject.code)}`}
                className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-5 py-2.5 text-xs font-medium text-[#F7F5EB] transition-opacity hover:opacity-90"
              >
                <span>Resume {nextSubject.code}</span>
                <span>→</span>
              </Link>
            )}
            <Link
              href="/pyq"
              className="inline-flex items-center gap-2 rounded-full border border-[#DDD9C9] bg-[#FDFCF7] px-4 py-2.5 text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
            >
              <span>AKTU PYQ Vault</span>
              <span>↗</span>
            </Link>
            <span className="font-mono text-xs text-[#57554E]">
              {subjects.length} Subjects • {totalTopics} Total Topics
            </span>
          </div>
        </section>

        {/* Overview Metrics */}
        <section
          id="overview"
          className="mt-12 rounded-3xl border border-[#DDD9C9] bg-[#FDFCF7] p-6 sm:p-8"
        >
          <div>
            <h2 className="text-base font-semibold tracking-tight text-[#111111]">
              Overview
            </h2>
            <p className="mt-0.5 text-xs text-[#57554E]">
              Live academic progress
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#DDD9C9] bg-[#F7F5EB]/60 p-5">
              <p className="font-mono text-2xl font-bold text-[#111111]">
                {overallPercent}%
              </p>
              <p className="mt-1 text-xs text-[#57554E]">Overall Mastery</p>
            </div>
            <div className="rounded-2xl border border-[#DDD9C9] bg-[#F7F5EB]/60 p-5">
              <p className="font-mono text-2xl font-bold text-[#111111]">
                {masteredTopics}/{totalTopics}
              </p>
              <p className="mt-1 text-xs text-[#57554E]">Topics Mastered</p>
            </div>
            <div className="rounded-2xl border border-[#DDD9C9] bg-[#F7F5EB]/60 p-5">
              <p className="font-mono text-2xl font-bold text-[#111111]">
                {revisionTopics}
              </p>
              <p className="mt-1 text-xs text-[#57554E]">Flagged for Revision</p>
            </div>
            <div className="rounded-2xl border border-[#DDD9C9] bg-[#F7F5EB]/60 p-5">
              <p className="font-mono text-2xl font-bold text-[#111111]">
                {totalCredits} Cr
              </p>
              <p className="mt-1 text-xs text-[#57554E]">
                {backlogSubjects.length} Backlog Queued
              </p>
            </div>
          </div>

          {/* Semester 3 Core Subjects */}
          <div id="semester-3" className="mt-10">
            <h2 className="text-base font-semibold tracking-tight text-[#111111]">
              Semester 3 — Core Subjects
            </h2>
            <p className="mt-0.5 text-xs text-[#57554E]">
              Select a subject to open its 5 unit folder drawers
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {regularSubjects.map((subject) => {
                const subTopics = subject.units.flatMap((u) => u.topics);
                const done = subTopics.filter((t) => t.completed).length;
                const total = subTopics.length;
                const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                return (
                  <Link
                    key={subject.id}
                    href={`/subject/${encodeURIComponent(subject.code)}`}
                    className="group flex flex-col justify-between rounded-2xl border border-[#DDD9C9] bg-[#F7F5EB]/50 p-5 transition-colors hover:border-[#111111] hover:bg-[#F7F5EB]"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-full border border-[#DDD9C9] bg-[#FDFCF7] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#111111]">
                          {subject.code}
                        </span>
                        <span className="font-mono text-xs text-[#57554E]">
                          {subject.credits} Credits
                        </span>
                      </div>

                      <h3 className="mt-3.5 text-base font-semibold tracking-tight text-[#111111] group-hover:underline">
                        {subject.name}
                      </h3>
                    </div>

                    <div className="mt-6">
                      <div className="flex items-center justify-between font-mono text-[11px] text-[#57554E]">
                        <span>
                          {done}/{total} topics
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE0]">
                        <div
                          className="h-full rounded-full bg-[#111111] transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Backlog Clearance */}
          <div id="backlog" className="mt-10 border-t border-[#DDD9C9] pt-8">
            <h2 className="text-base font-semibold tracking-tight text-[#111111]">
              Backlog Clearance
            </h2>
            <p className="mt-0.5 text-xs text-[#57554E]">
              Carryover subjects tracked alongside Semester 3
            </p>

            {backlogSubjects.length === 0 ? (
              <div className="mt-4 rounded-2xl border border-dashed border-[#DDD9C9] bg-[#F7F5EB]/40 p-6 text-center text-xs text-[#57554E]">
                No active carryover subjects queued right now.
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {backlogSubjects.map((subject) => {
                  const subTopics = subject.units.flatMap((u) => u.topics);
                  const done = subTopics.filter((t) => t.completed).length;
                  const total = subTopics.length;
                  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

                  return (
                    <Link
                      key={subject.id}
                      href={`/subject/${encodeURIComponent(subject.code)}`}
                      className="group flex flex-col justify-between rounded-2xl border border-[#DDD9C9] bg-[#F7F5EB]/50 p-5 transition-colors hover:border-[#111111] hover:bg-[#F7F5EB]"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="rounded-full bg-[#111111] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[#F7F5EB]">
                            {subject.code} • Backlog
                          </span>
                          <span className="font-mono text-xs text-[#57554E]">
                            {subject.credits} Credits
                          </span>
                        </div>

                        <h3 className="mt-3.5 text-base font-semibold tracking-tight text-[#111111] group-hover:underline">
                          {subject.name}
                        </h3>
                      </div>

                      <div className="mt-6">
                        <div className="flex items-center justify-between font-mono text-[11px] text-[#57554E]">
                          <span>
                            {done}/{total} topics
                          </span>
                          <span>{pct}%</span>
                        </div>
                        <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EFECE0]">
                          <div
                            className="h-full rounded-full bg-[#111111] transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F5EB] font-mono text-xs text-[#57554E]">
          Loading Atelier...
        </div>
      }
    >
      <AuthenticatedDashboard />
    </Suspense>
  );
}