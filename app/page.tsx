"use client";

import { useAuth } from "@/context/AuthContext";
import { Flame, ShieldCheck, TrendingUp } from "lucide-react";
import LoginButton from "./components/LoginButton";
import LogoutButton from "./components/LogoutButton";
import CreatePost from "./components/CreatePost";
import PostFeed from "./components/PostFeed";

export default function Home() {
  const { user } = useAuth();

  return (
    <main className="min-h-screen px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6">
        <header className="rounded-[1.75rem] border border-white/70 bg-white/90 p-6 shadow-[0_25px_80px_rgba(15,23,42,0.08)] backdrop-blur">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.32em] text-orange-500">
                Mini Reddit Style Feed
              </p>
              <h1 className="mt-2 max-w-3xl text-4xl font-black text-slate-950 sm:text-5xl">
                Discuss ideas in a cleaner, more scrollable community feed.
              </h1>
              <p className="mt-3 max-w-2xl text-base text-slate-600">
                Your app now focuses on posts with better structure: title, description, tags, and live likes.
              </p>
            </div>
            {user && (
              <div className="flex flex-wrap items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
                <span className="font-semibold text-slate-900">{user.displayName}</span>
                <LogoutButton />
              </div>
            )}
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div className="rounded-2xl bg-orange-50 p-4">
              <div className="inline-flex rounded-full bg-white p-2 text-orange-500 shadow-sm">
                <Flame className="h-5 w-5" />
              </div>
              <p className="mt-3 font-semibold text-slate-900">Reddit-inspired feed</p>
              <p className="mt-1 text-sm text-slate-600">Card voting rail, scanning-friendly titles, and roomy discussion previews.</p>
            </div>
            <div className="rounded-2xl bg-sky-50 p-4">
              <div className="inline-flex rounded-full bg-white p-2 text-sky-600 shadow-sm">
                <TrendingUp className="h-5 w-5" />
              </div>
              <p className="mt-3 font-semibold text-slate-900">Stronger post structure</p>
              <p className="mt-1 text-sm text-slate-600">Every new post supports title, description, and tags for better discovery.</p>
            </div>
            <div className="rounded-2xl bg-emerald-50 p-4">
              <div className="inline-flex rounded-full bg-white p-2 text-emerald-600 shadow-sm">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <p className="mt-3 font-semibold text-slate-900">App-ready polish</p>
              <p className="mt-1 text-sm text-slate-600">A clearer landing area, better buttons, and balanced desktop/mobile spacing.</p>
            </div>
          </div>

          {!user && (
            <div className="mt-6 rounded-3xl border border-slate-200 bg-slate-50 p-6 text-center shadow-inner shadow-white">
              <p className="text-lg font-medium text-slate-900">Sign in to start posting, tagging, and liking in real time.</p>
              <div className="mt-4 flex justify-center">
                <LoginButton />
              </div>
            </div>
          )}
        </header>

        {user ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-6">
              <CreatePost />
              <PostFeed />
            </div>

            <aside className="space-y-6">
              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)]">
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-500">Feed tips</p>
                <h2 className="mt-2 text-xl font-bold text-slate-950">Write posts people can scan fast</h2>
                <ul className="mt-4 space-y-3 text-sm text-slate-600">
                  <li>Use a short title that explains the topic immediately.</li>
                  <li>Add enough description so readers understand the context.</li>
                  <li>Use tags like `react`, `firebase`, or `design` to group topics.</li>
                </ul>
              </section>

              <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.06)]">
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-orange-500">Community</p>
                <h2 className="mt-2 text-xl font-bold text-slate-950">Built for conversation</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  The layout is now closer to a forum feed: strong hierarchy, voting emphasis, and a cleaner reading column.
                </p>
              </section>
            </aside>
          </div>
        ) : null}
      </div>
    </main>
  );
}
