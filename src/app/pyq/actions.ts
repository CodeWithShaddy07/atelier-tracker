'use server';

import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { AKTU_SEM3_PYQ_SEEDS } from '@/lib/aktu-pyq-seeds';

export async function addPyqAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;

  const subjectCode = String(formData.get('subjectCode') ?? '').trim();
  const unitNumber = Number(formData.get('unitNumber') ?? 1);
  const marks = String(formData.get('marks') ?? '7M').trim();
  const examSession = String(formData.get('examSession') ?? '2024-25').trim();
  const question = String(formData.get('question') ?? '').trim();
  const notes = String(formData.get('notes') ?? '').trim();
  const solutionUrl = String(formData.get('solutionUrl') ?? '').trim();

  if (!subjectCode || !question) return;

  await prisma.pyqEntry.create({
    data: {
      userId: user.id,
      subjectCode,
      unitNumber: Number.isNaN(unitNumber) ? 1 : unitNumber,
      marks,
      examSession,
      question,
      notes,
      solutionUrl: solutionUrl || null,
    },
  });

  revalidatePath('/pyq');
}

export async function seedHighYieldPyqsAction() {
  const user = await getCurrentUser();
  if (!user) return;

  const existing = await prisma.pyqEntry.findMany({
    where: { userId: user.id },
    select: { question: true },
  });
  const existingSet = new Set(
    existing.map((e) => e.question.trim().toLowerCase())
  );

  const toInsert = AKTU_SEM3_PYQ_SEEDS.filter(
    (seed) => !existingSet.has(seed.question.trim().toLowerCase())
  );

  if (toInsert.length > 0) {
    await prisma.pyqEntry.createMany({
      data: toInsert.map((seed) => ({
        userId: user.id,
        subjectCode: seed.subjectCode,
        unitNumber: seed.unitNumber,
        marks: seed.marks,
        examSession: seed.examSession,
        question: seed.question,
        notes: seed.notes,
        solved: false,
      })),
    });
  }

  revalidatePath('/pyq');
}

export async function togglePyqSolvedAction(id: string, nextSolved: boolean) {
  const user = await getCurrentUser();
  if (!user) return;

  await prisma.pyqEntry.updateMany({
    where: { id, userId: user.id },
    data: { solved: nextSolved },
  });

  revalidatePath('/pyq');
}

export async function updatePyqNotesAction(formData: FormData) {
  const user = await getCurrentUser();
  if (!user) return;

  const id = String(formData.get('id') ?? '');
  const notes = String(formData.get('notes') ?? '').trim();
  if (!id) return;

  await prisma.pyqEntry.updateMany({
    where: { id, userId: user.id },
    data: { notes },
  });

  revalidatePath('/pyq');
}

export async function deletePyqAction(id: string) {
  const user = await getCurrentUser();
  if (!user) return;

  await prisma.pyqEntry.deleteMany({
    where: { id, userId: user.id },
  });

  revalidatePath('/pyq');
}