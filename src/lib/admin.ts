import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';

function isBootstrapAdminEmail(email: string): boolean {
  const raw = process.env.ADMIN_EMAILS ?? '';
  const allowlist = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowlist.includes(email.trim().toLowerCase());
}

export async function getAdminUser() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) return null;

  const dbUser = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
    },
  });

  if (!dbUser) return null;

  if (dbUser.role === 'ADMIN') {
    return dbUser;
  }

  if (isBootstrapAdminEmail(dbUser.email)) {
    return prisma.user.update({
      where: { id: dbUser.id },
      data: { role: 'ADMIN' },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
      },
    });
  }

  return null;
}

export async function requireAdmin(mode: 'page' | 'action' = 'page') {
  const admin = await getAdminUser();
  if (!admin) {
    if (mode === 'action') {
      throw new Error('Unauthorized: Admin privileges required.');
    }
    redirect('/');
  }
  return admin;
}