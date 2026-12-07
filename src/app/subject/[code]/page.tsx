import { Suspense } from 'react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { getAdminUser } from '@/lib/admin';
import UserPanelButton from '@/components/UserPanelButton';
import NavbarTopicSearch, {
  type NavbarSearchTopic,
} from '@/components/NavbarTopicSearch';
import SubjectWorkspace from '@/components/SubjectWorkspace';
import { PREF_COOKIES } from '@/lib/prefs-cookie';

interface SubjectPageProps {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ unit?: string }>;
}

/**
 * Tiny client cookie sync so opening a subject updates `atelier_last_subject`
 * without violating Next.js's Server Component cookie-write restriction.
 */
function LastSubjectCookieSync({
  cookieName,
  subjectCode,
}: {
  cookieName: string;
  subjectCode: string;
}) {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `document.cookie = ${JSON.stringify(
          `${cookieName}=${encodeURIComponent(subjectCode)}; Path=/; Max-Age=${
            60 * 60 * 24 * 30
          }; SameSite=Lax`
        )};`,
      }}
    />
  );
}

async function AuthenticatedSubjectWorkspace({
  params,
  searchParams,
}: SubjectPageProps) {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login');
  }

  const [{ code }, resolvedSearchParams, adminUser] = await Promise.all([
    params,
    searchParams,
    getAdminUser(),
  ]);

  const decodedCode = decodeURIComponent(code);
  const isAdmin = Boolean(adminUser);

  const [subject, allSubjects] = await Promise.all([
    prisma.subject.findFirst({
      where: {
        userId: user.id,
        code: {
          equals: decodedCode,
          mode: 'insensitive',
        },
      },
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
    }),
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
      orderBy: [{ isBacklog: 'asc' }, { code: 'asc' }],
    }),
  ]);

  if (!subject) {
    notFound();
  }

  const initialUnitNumber = Number(resolvedSearchParams.unit);
  const initialActiveUnit =
    !Number.isNaN(initialUnitNumber) && initialUnitNumber >= 1
      ? initialUnitNumber
      : 1;

  const navbarTopics: NavbarSearchTopic[] = allSubjects.flatMap((sub) =>
    sub.units.flatMap((unit) =>
      unit.topics.map((topic) => ({
        id: topic.id,
        title: topic.title,
        unitNumber: unit.unitNumber,
        unitTitle: unit.title,
        subjectCode: sub.code,
        subjectName: sub.name,
        status: topic.completed
          ? 'mastered'
          : topic.notes.startsWith('[REV]')
          ? 'revision'
          : 'unstarted',
        notesPreview: topic.notes.replace(/^\[REV\]\s*/, ''),
      }))
    )
  );

  return (
    <div className="min-h-screen bg-[#F7F5EB] text-[#111111]">
      <LastSubjectCookieSync
        cookieName={PREF_COOKIES.lastSubject}
        subjectCode={subject.code}
      />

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
              resumeHref={`/subject/${encodeURIComponent(subject.code)}`}
              resumeLabel={`${subject.code} Workspace`}
              navLinks={[
                { label: 'Overview', href: '/' },
                { label: 'Semester 3', href: '/#semester-3' },
                { label: 'Backlog', href: '/#backlog' },
                { label: 'PYQ Vault', href: '/pyq' },
                ...(isAdmin ? [{ label: 'Admin Panel', href: '/admin' }] : []),
              ]}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {/* Breadcrumb & Subject Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 font-mono text-xs text-[#57554E]">
              <Link href="/" className="hover:text-[#111111]">
                ← All Subjects
              </Link>
              <span>/</span>
              <span className="rounded-full border border-[#DDD9C9] bg-[#FDFCF7] px-2.5 py-0.5 font-semibold text-[#111111]">
                {subject.code}
              </span>
              {subject.isBacklog && (
                <span className="rounded-full bg-[#111111] px-2.5 py-0.5 text-[10px] font-semibold text-[#F7F5EB]">
                  Backlog
                </span>
              )}
            </div>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111]">
              {subject.name}
            </h1>
          </div>

          <Link
            href={`/pyq?subject=${encodeURIComponent(subject.code)}`}
            className="rounded-full border border-[#DDD9C9] bg-[#FDFCF7] px-4 py-2 font-mono text-xs font-medium text-[#111111] transition-colors hover:border-[#111111]"
          >
            {subject.code} PYQs ↗
          </Link>
        </div>

        {/* Interactive Unit Folder Drawers */}
        <div className="mt-8">
          <SubjectWorkspace
            subject={subject}
          />
        </div>
      </main>
    </div>
  );
}

export default function SubjectPage({
  params,
  searchParams,
}: SubjectPageProps) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F5EB] font-mono text-xs text-[#57554E]">
          Opening Subject Workspace...
        </div>
      }
    >
      <AuthenticatedSubjectWorkspace
        params={params}
        searchParams={searchParams}
      />
    </Suspense>
  );
}