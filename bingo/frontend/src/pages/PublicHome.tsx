import React from "react";
import { Link } from "react-router-dom";
import AppShell from "../components/AppShell";

function Hero() {
  return (
    <section className="pt-12 pb-16 text-slate-700 dark:text-slate-100">
      <div className="w-full px-4 lg:px-8 grid md:grid-cols-2 gap-8 items-center">
        <div className="space-y-6">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
            Find nearby recycling bins and{" "}
            <span className="text-emerald-600 dark:text-emerald-400">
              earn rewards
            </span>
          </h1>
          <p>
            Explore e-waste, plastic and paper recycling points near you. Track
            your activity and climb the leaderboard—turn small habits into big
            impact.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/public-map"
              className="px-5 py-3 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 transition-colors"
            >
              Open Map
            </Link>
            <Link
              to="/signup"
              className="px-5 py-3 rounded-lg border border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-zinc-700 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              Create Account
            </Link>
          </div>
          <ul className="text-sm grid grid-cols-2 gap-x-6 mt-2">
            <li>• Real-time locations</li>
            <li>• Proximity verification</li>
            <li>• Challenges & events</li>
            <li>• Streaks & leaderboard</li>
          </ul>
        </div>
        <div className="relative">
          <img
            src="/images/publicHome_samplePic.jpg"
            alt="BinGo recycling map preview"
            className="aspect-[4/3] w-full rounded-2xl border border-slate-200 dark:border-zinc-700 object-cover"
          />
        </div>
      </div>
    </section>
  );
}

function FeatureCard({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="rounded-xl border border-slate-200 dark:border-zinc-700 p-5 bg-white dark:bg-zinc-800 shadow-sm hover:shadow transition">
      <div className="text-base font-semibold text-slate-700 dark:text-slate-100">
        {title}
      </div>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{desc}</p>
    </div>
  );
}

function Features() {
  const features = [
    {
      title: "Smart bin filters",
      desc: "Filter by e-waste, plastic, or paper and sort by distance.",
    },
    {
      title: "Real-time verification",
      desc: "Confirm proximity to ensure genuine recycling activity.",
    },
    {
      title: "Activity tracking",
      desc: "Keep a log of your recycling and watch your streak grow.",
    },
  ];
  return (
    <section className="py-12 bg-slate-50 dark:bg-zinc-900 border-y border-slate-200 dark:border-zinc-700">
      <div className="w-full px-4 lg:px-8">
        <h2 className="text-2xl font-bold mb-6 text-slate-700 dark:text-slate-100">
          Features
        </h2>
        <div className="grid md:grid-cols-3 gap-5">
          {features.map((f) => (
            <FeatureCard key={f.title} title={f.title} desc={f.desc} />
          ))}
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const steps = [
    {
      n: 1,
      title: "Enable location",
      desc: "We’ll use your device location to find nearby bins.",
    },
    {
      n: 2,
      title: "Pick a bin",
      desc: "Choose the right bin type and head over.",
    },
    {
      n: 3,
      title: "Log and earn",
      desc: "Verify proximity, log your action, and collect points.",
    },
  ];
  return (
    <section className="py-16 text-slate-700 dark:text-slate-100 bg-slate-50 dark:bg-zinc-900">
      <div className="w-full px-4 lg:px-8">
        <h2 className="text-2xl font-bold mb-8 text-slate-700 dark:text-slate-100">
          How it works
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {steps.map((s) => (
            <div key={s.n} className="flex gap-4 items-start">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600 dark:bg-emerald-500 text-white font-bold">
                {s.n}
              </div>
              <div>
                <div className="font-semibold text-slate-700 dark:text-slate-100">
                  {s.title}
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {s.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function PublicHome(): React.ReactElement {
  return (
    <AppShell>
      <main className="pt-16 min-h-screen">
        <Hero />
        <Features />
        <HowItWorks />
      </main>
    </AppShell>
  );
}
