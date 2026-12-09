"use client";

import { useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabaseClient";

const TRY_AGAIN_MESSAGE = "We couldn't sign you in right now. Please try again.";

// Email and password sign-in with Supabase Auth (S1-AC1). There's no sign-up form yet,
// so new accounts are added in the Supabase dashboard.
export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (email.trim() === "" || password === "") {
      setError("Enter your email and password.");
      return;
    }

    setIsSigningIn(true);
    setError(null);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        setError(
          signInError.code === "invalid_credentials"
            ? "That email and password don't match an account."
            : TRY_AGAIN_MESSAGE,
        );
      }
    } catch {
      setError(TRY_AGAIN_MESSAGE);
    } finally {
      setIsSigningIn(false);
    }
  }

  const inputClass =
    "mb-4 w-full rounded-lg border-[1.5px] border-line bg-white px-4 py-[13px] font-sans text-base";

  return (
    <main className="mx-auto max-w-[560px] px-4 py-10">
      <p className="mb-5 font-sans text-[15px] leading-[1.4] text-ink">
        Can&apos;t decide what to watch? Tell us your mood and get 10 movie or show ideas.
      </p>
      <h1 className="mt-1.5 mb-2 text-[34px] leading-[1.15] font-medium">Sign in</h1>
      <p className="mb-6 text-muted">
        Your services and searches are saved to your account. Other users can&apos;t see them.
      </p>
      <form onSubmit={signIn} noValidate>
        <label htmlFor="email" className="mb-1.5 block font-sans text-sm font-semibold text-ink">
          Email
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={inputClass}
        />
        <label htmlFor="password" className="mb-1.5 block font-sans text-sm font-semibold text-ink">
          Password
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className={inputClass}
        />
        {error && (
          <p role="alert" className="mb-2 font-sans text-[15px] font-semibold text-[#a3261b]">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={isSigningIn}
          className="mt-3 block w-full cursor-pointer rounded-lg bg-rust p-3.5 text-center font-sans text-base font-semibold text-white disabled:cursor-wait disabled:opacity-70"
        >
          {isSigningIn ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </main>
  );
}
