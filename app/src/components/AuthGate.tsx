"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import MoviePicker from "@/components/MoviePicker";
import SignIn from "@/components/SignIn";
import { supabase } from "@/lib/supabaseClient";

// Shows the sign-in screen until the user signs in, then the movie picker (S1-AC1).
export default function AuthGate() {
  // undefined means the app is still checking whether someone is signed in.
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    // Runs right away with the current session, then again after every sign-in or sign-out.
    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  if (session === undefined) {
    return (
      <main className="mx-auto max-w-[560px] px-4 py-10">
        <p role="status" className="font-sans text-[15px] text-muted">
          Loading…
        </p>
      </main>
    );
  }

  if (session === null) return <SignIn />;

  return (
    <>
      <header className="mx-auto flex max-w-[560px] items-center justify-end gap-3 px-4 pt-4 font-sans text-sm text-muted">
        <span className="[overflow-wrap:anywhere]">Signed in as {session.user.email}</span>
        <button
          type="button"
          onClick={() => void supabase.auth.signOut()}
          className="cursor-pointer underline"
        >
          Sign out
        </button>
      </header>
      {/* The key starts the picker fresh for each user, so one user's choices never show for another. */}
      <MoviePicker key={session.user.id} userId={session.user.id} />
    </>
  );
}
