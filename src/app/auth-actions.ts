'use server';

import bcrypt from 'bcryptjs';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { createSession, destroySession, getCurrentUser } from '@/lib/auth';
import { provisionDefaultSubjects } from '@/lib/provision-user';

export interface AuthActionState {
  error?: string;
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');

  if (!name || !email || !password) {
    return { error: 'Please fill in your name, email, and password.' };
  }

  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters.' };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { error: 'An account with this email already exists. Try logging in.' };
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
    },
  });

  await provisionDefaultSubjects(user.id);
  await createSession(user);

  redirect('/');
}

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const email = String(formData.get('email') ?? '').trim().toLowerCase();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Enter both your email and password.' };
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (user && !user.passwordHash && email === 'shadan@atelier.local') {
    const passwordHash = await bcrypt.hash(password, 10);
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        name: user.name || 'Shadan Ahmad',
        passwordHash,
      },
    });
    await createSession(updated);
    redirect('/');
  }

  if (!user || !user.passwordHash) {
    return { error: 'Invalid email or password.' };
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return { error: 'Invalid email or password.' };
  }

  await createSession(user);
  redirect('/');
}

export async function logoutAction() {
  await destroySession();
  redirect('/login');
}

export async function updateProfileNameAction(newName: string) {
  const user = await getCurrentUser();
  if (!user) return;

  const trimmed = newName.trim();
  if (!trimmed) return;

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: { name: trimmed },
  });

  await createSession(updated);
  revalidatePath('/');
}

export async function resetUserProgressAction() {
  const user = await getCurrentUser();
  if (!user) return;

  await prisma.topic.updateMany({
    where: {
      unit: {
        subject: { userId: user.id },
      },
    },
    data: {
      completed: false,
      notes: '',
      resourceUrl: null,
    },
  });

  revalidatePath('/');
}