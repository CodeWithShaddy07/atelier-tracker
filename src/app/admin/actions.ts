'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/admin';

export async function toggleUserRoleAction(
  targetUserId: string,
  nextRole: 'STUDENT' | 'ADMIN'
) {
  const admin = await requireAdmin('action');

  // Prevent locking yourself out of admin
  if (admin.id === targetUserId && nextRole !== 'ADMIN') {
    return;
  }

  await prisma.user.update({
    where: { id: targetUserId },
    data: { role: nextRole },
  });

  revalidatePath('/admin');
  revalidatePath('/');
}

export async function deleteUserAccountAction(targetUserId: string) {
  const admin = await requireAdmin('action');

  // Never allow deleting your own active admin account
  if (admin.id === targetUserId) {
    return;
  }

  await prisma.user.delete({
    where: { id: targetUserId },
  });

  revalidatePath('/admin');
}

export async function broadcastPyqToAllUsersAction(formData: FormData) {
  await requireAdmin('action');

  const subjectCode = String(formData.get('subjectCode') ?? '').trim();
  const unitNumber = Number(formData.get('unitNumber') ?? 1);
  const marks = String(formData.get('marks') ?? '7M').trim();
  const examSession = String(formData.get('examSession') ?? '2024-25').trim();
  const question = String(formData.get('question') ?? '').trim();
  const notes = String(formData.get('notes') ?? '').trim();
  const solutionUrl = String(formData.get('solutionUrl') ?? '').trim();

  if (!subjectCode || !question) return;

  const users = await prisma.user.findMany({
    select: { id: true },
  });

  if (users.length === 0) return;

  await prisma.pyqEntry.createMany({
    data: users.map((u) => ({
      userId: u.id,
      subjectCode,
      unitNumber: Number.isNaN(unitNumber) ? 1 : unitNumber,
      marks,
      examSession,
      question,
      notes,
      solutionUrl: solutionUrl || null,
      solved: false,
    })),
  });

  revalidatePath('/admin');
  revalidatePath('/pyq');
}