import { cookies } from 'next/headers';

export const PREF_COOKIES = {
  lastSubject: 'atelier_last_subject',
  pyqMarks: 'atelier_pyq_marks',
} as const;

const ONE_MONTH_SECONDS = 60 * 60 * 24 * 30;

export async function getStudyPreferences() {
  const store = await cookies();
  return {
    lastSubject: store.get(PREF_COOKIES.lastSubject)?.value ?? null,
    pyqMarks: store.get(PREF_COOKIES.pyqMarks)?.value ?? 'ALL',
  };
}

export async function setStudyPreference(
  name: keyof typeof PREF_COOKIES,
  value: string
) {
  const store = await cookies();
  store.set(PREF_COOKIES[name], value, {
    httpOnly: false,
    sameSite: 'lax',
    path: '/',
    maxAge: ONE_MONTH_SECONDS,
  });
}