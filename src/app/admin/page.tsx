import { Suspense } from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';
import UserPanelButton from '@/components/UserPanelButton';
import {
  broadcastPyqToAllUsersAction,
  deleteUserAccountAction,
  toggleUserRoleAction,
} from '@/app/admin/actions';

async function AuthenticatedAdminPanel() {
  const admin = await requireAdmin('page');

  const [users, totalSubjects, totalTopics, masteredTopics, totalPyqs] =
    await Promise.all([
      prisma.user.findMany({
        orderBy: [{ role: 'asc' }, { createdAt: 'desc' }],
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true,
          _count: {
            select: {
              subjects: true,
              pyqs: true,
            },
          },
        },
      }),
      prisma.subject.count(),
      prisma.topic.count(),
      prisma.topic.count({ where: { completed: true } }),
      prisma.pyqEntry.count(),
    ]);

  const globalMasteryPct =
    totalTopics > 0 ? Math.round((masteredTopics / totalTopics) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#F7F5EB] text-[#111111]">
      {/* Sticky Cream & Ink Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#DDD9C9] bg-[#F7F5EB]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-base font-semibold tracking-tight text-[#111111]"
            >
              Atelier Study Tracker
            </Link>
            <span className="rounded-full bg-[#111111] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#F7F5EB]">
              Admin
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-xs font-medium text-[#57554E] md:flex">
            <Link href="/" className="transition-colors hover:text-[#111111]">
              Dashboard
            </Link>
            <Link
              href="/pyq"
              className="transition-colors hover:text-[#111111]"
            >
              PYQ Vault
            </Link>
            <Link
              href="/admin"
              className="border-b border-[#111111] pb-0.5 text-[#111111]"
            >
              Admin Panel
            </Link>
          </nav>

          <UserPanelButton
            user={{ name: admin.name, email: admin.email }}
            resumeHref="/admin"
            resumeLabel="Admin Control Panel"
            navLinks={[
              { label: 'Dashboard', href: '/' },
              { label: 'PYQ Vault', href: '/pyq' },
              { label: 'Admin Panel', href: '/admin' },
            ]}
          />
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {/* Header */}
        <div>
          <span className="rounded-full border border-[#DDD9C9] bg-[#FDFCF7] px-3 py-1 font-mono text-[11px] text-[#57554E]">
            Role-Based Access Control • Verified Session
          </span>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-[#111111]">
            Admin Control Panel
          </h1>
          <p className="mt-1 text-xs text-[#57554E]">
            Manage student accounts, assign roles, monitor platform progress, and broadcast AKTU PYQs across all workspaces.
          </p>
        </div>

        {/* Platform Telemetry */}
        <section className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <div className="rounded-2xl border border-[#DDD9C9] bg-[#FDFCF7] p-5">
            <p className="font-mono text-2xl font-bold text-[#111111]">
              {users.length}
            </p>
            <p className="mt-1 text-xs text-[#57554E]">Registered Accounts</p>
          </div>
          <div className="rounded-2xl border border-[#DDD9C9] bg-[#FDFCF7] p-5">
            <p className="font-mono text-2xl font-bold text-[#111111]">
              {totalSubjects}
            </p>
            <p className="mt-1 text-xs text-[#57554E]">Active Subject Decks</p>
          </div>
          <div className="rounded-2xl border border-[#DDD9C9] bg-[#FDFCF7] p-5">
            <p className="font-mono text-2xl font-bold text-[#111111]">
              {globalMasteryPct}%
            </p>
            <p className="mt-1 text-xs text-[#57554E]">
              Global Mastery ({masteredTopics}/{totalTopics})
            </p>
          </div>
          <div className="rounded-2xl border border-[#DDD9C9] bg-[#FDFCF7] p-5">
            <p className="font-mono text-2xl font-bold text-[#111111]">
              {totalPyqs}
            </p>
            <p className="mt-1 text-xs text-[#57554E]">Total Vault PYQs</p>
          </div>
        </section>

        {/* Broadcast High-Yield PYQ to All Students */}
        <form
          action={broadcastPyqToAllUsersAction}
          className="mt-8 rounded-3xl border border-[#DDD9C9] bg-[#FDFCF7] p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57554E]">
                Global Content Push
              </p>
              <h2 className="mt-1 text-base font-semibold text-[#111111]">
                Broadcast PYQ to All Student Vaults
              </h2>
            </div>
            <span className="rounded-full border border-[#DDD9C9] bg-[#F7F5EB] px-3 py-1 font-mono text-[11px] text-[#57554E]">
              Pushes to {users.length} {users.length === 1 ? 'user' : 'users'}
            </span>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-4">
            <input
              name="subjectCode"
              type="text"
              required
              defaultValue="BCS-301"
              placeholder="Subject Code (e.g. BCS-301)"
              className="rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3 py-2 font-mono text-xs uppercase text-[#111111] focus:border-[#111111] focus:outline-none"
            />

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
              <option value="2M">2 Marks</option>
              <option value="7M">7 Marks</option>
              <option value="10M">10 Marks</option>
            </select>

            <input
              name="examSession"
              type="text"
              defaultValue="2024-25"
              placeholder="Session e.g. 2024-25"
              className="rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3 py-2 font-mono text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <input
              name="question"
              type="text"
              required
              placeholder="Question statement to push to every student's /pyq vault..."
              className="rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3.5 py-2.5 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            />

            <input
              name="notes"
              type="text"
              placeholder="Answer outline / formula hint (optional)"
              className="rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3.5 py-2.5 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            />
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <input
              name="solutionUrl"
              type="url"
              placeholder="Solution PDF / video link (optional)"
              className="min-w-0 flex-1 rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3.5 py-2 text-xs text-[#111111] focus:border-[#111111] focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-[#111111] px-5 py-2 text-xs font-medium text-[#F7F5EB] transition-opacity hover:opacity-90"
            >
              Broadcast to All Users
            </button>
          </div>
        </form>

        {/* Registered Users & Role Directory */}
        <section className="mt-8 rounded-3xl border border-[#DDD9C9] bg-[#FDFCF7] p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold tracking-tight text-[#111111]">
                User &amp; Role Directory
              </h2>
              <p className="mt-0.5 text-xs text-[#57554E]">
                Only ADMIN accounts can access /admin or run administrative mutations
              </p>
            </div>
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#DDD9C9] font-mono text-[11px] uppercase text-[#57554E]">
                  <th className="py-3 pr-4">Student</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Subjects / PYQs</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DDD9C9]/70">
                {users.map((u) => {
                  const isSelf = u.id === admin.id;
                  const nextRole = u.role === 'ADMIN' ? 'STUDENT' : 'ADMIN';

                  return (
                    <tr key={u.id} className="hover:bg-[#F7F5EB]/50">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#111111]">
                          {u.name || 'Unnamed Student'}{' '}
                          {isSelf && (
                            <span className="font-mono text-[10px] font-normal text-[#57554E]">
                              (You)
                            </span>
                          )}
                        </p>
                        <p className="font-mono text-[11px] text-[#57554E]">
                          {u.email}
                        </p>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                            u.role === 'ADMIN'
                              ? 'bg-[#111111] text-[#F7F5EB]'
                              : 'border border-[#DDD9C9] bg-[#F7F5EB] text-[#57554E]'
                          }`}
                        >
                          {u.role}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#57554E]">
                        {u._count.subjects} subjects • {u._count.pyqs} PYQs
                      </td>

                      <td className="py-3.5 px-4 font-mono text-[11px] text-[#57554E]">
                        {new Date(u.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>

                      <td className="py-3.5 pl-4 text-right">
                        {isSelf ? (
                          <span className="font-mono text-[11px] text-[#57554E]">
                            Protected Session
                          </span>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <form
                              action={async () => {
                                'use server';
                                await toggleUserRoleAction(u.id, nextRole);
                              }}
                            >
                              <button
                                type="submit"
                                className="rounded-full border border-[#DDD9C9] bg-[#F7F5EB] px-3 py-1 font-mono text-[11px] font-medium text-[#111111] hover:border-[#111111]"
                              >
                                Make {nextRole}
                              </button>
                            </form>

                            <form
                              action={async () => {
                                'use server';
                                await deleteUserAccountAction(u.id);
                              }}
                            >
                              <button
                                type="submit"
                                className="rounded-full border border-[#DDD9C9] px-2.5 py-1 font-mono text-[11px] text-[#57554E] hover:border-[#111111] hover:text-[#111111]"
                              >
                                Remove
                              </button>
                            </form>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#F7F5EB] font-mono text-xs text-[#57554E]">
          Verifying Admin Clearance...
        </div>
      }
    >
      <AuthenticatedAdminPanel />
    </Suspense>
  );
}