'use client';

import { useActionState, useState } from 'react';
import { loginAction, signUpAction, type AuthActionState } from '@/app/auth-actions';

const initialState: AuthActionState = {};

export default function LoginPage() {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [loginState, loginDispatch, isLoggingIn] = useActionState(
    loginAction,
    initialState
  );
  const [signupState, signupDispatch, isSigningUp] = useActionState(
    signUpAction,
    initialState
  );

  const activeError = mode === 'login' ? loginState.error : signupState.error;
  const isSubmitting = mode === 'login' ? isLoggingIn : isSigningUp;

  return (
    <main className="flex min-h-screen flex-col justify-between bg-[#F7F5EB] px-6 py-10 text-[#111111]">
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <span className="text-base font-semibold tracking-tight text-[#111111]">
          Atelier Study Tracker
        </span>
        <span className="rounded-full border border-[#DDD9C9] bg-[#FDFCF7] px-3.5 py-1 font-mono text-xs text-[#57554E]">
          AKTU B.Tech AI
        </span>
      </header>

      <div className="mx-auto my-auto w-full max-w-md py-12">
        <div className="rounded-2xl border border-[#DDD9C9] bg-[#FDFCF7] p-8 shadow-sm">
          <div className="grid grid-cols-2 rounded-full border border-[#DDD9C9] bg-[#EFECE0] p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`rounded-full py-2 transition-colors ${
                mode === 'login'
                  ? 'bg-[#111111] text-[#F7F5EB]'
                  : 'text-[#57554E] hover:text-[#111111]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => setMode('signup')}
              className={`rounded-full py-2 transition-colors ${
                mode === 'signup'
                  ? 'bg-[#111111] text-[#F7F5EB]'
                  : 'text-[#57554E] hover:text-[#111111]'
              }`}
            >
              Create Account
            </button>
          </div>

          <h1 className="mt-6 text-2xl font-semibold tracking-tight text-[#111111]">
            {mode === 'login' ? 'Welcome back' : 'Create your workspace'}
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-[#57554E]">
            {mode === 'login'
              ? 'Sign in to access your Semester 3 folder drawers, notes, and revision flags.'
              : 'Get your own personal copy of the AKTU Sem 3 syllabus, video lectures, and notes.'}
          </p>

          {activeError && (
            <div className="mt-4 rounded-xl border border-[#111111] bg-[#EFECE0] px-3.5 py-2.5 text-xs font-medium text-[#111111]">
              {activeError}
            </div>
          )}

          <form
            action={mode === 'login' ? loginDispatch : signupDispatch}
            className="mt-6 space-y-4"
          >
            {mode === 'signup' && (
              <div>
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57554E]">
                  Full Name
                </label>
                <input
                  name="name"
                  type="text"
                  required
                  placeholder="e.g. Shadan Ahmad"
                  className="mt-1.5 w-full rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#57554E]/50 focus:border-[#111111] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57554E]">
                Email Address
              </label>
              <input
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#57554E]/50 focus:border-[#111111] focus:outline-none"
              />
            </div>

            <div>
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-wider text-[#57554E]">
                Password
              </label>
              <input
                name="password"
                type="password"
                required
                minLength={6}
                placeholder="Minimum 6 characters"
                className="mt-1.5 w-full rounded-xl border border-[#DDD9C9] bg-[#F7F5EB]/70 px-3.5 py-2.5 text-sm text-[#111111] placeholder:text-[#57554E]/50 focus:border-[#111111] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-2 w-full rounded-full bg-[#111111] py-3 text-sm font-medium text-[#F7F5EB] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {isSubmitting
                ? 'Preparing Workspace...'
                : mode === 'login'
                ? 'Open My Atelier →'
                : 'Create Workspace & Seed Syllabus →'}
            </button>
          </form>
        </div>
      </div>

      <footer className="mx-auto w-full max-w-5xl text-center font-mono text-xs text-[#57554E]">
        Each student receives an isolated syllabus workspace &amp; progress tracker.
      </footer>
    </main>
  );
}