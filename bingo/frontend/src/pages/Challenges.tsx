import React from "react";
import { Link, Outlet } from "react-router-dom";
import AppShell from "../components/AppShell";

function Tile({
  to,
  title,
  desc,
  emoji,
}: {
  to: string;
  title: string;
  desc: string;
  emoji: string;
}) {
  return (
    <Link
      to={to}
      className="block rounded-2xl border border-slate-200 bg-white p-6 hover:border-emerald-400 transition dark:bg-zinc-800"
    >
      <div className="text-3xl">{emoji}</div>
      <h3 className="mt-3 text-slate-600 text-lg font-semibold dark:text-white">{title}</h3>
      <p className="mt-1 text-slate-600 text-sm dark:text-white">{desc}</p>
    </Link>
  );
}

export default function Challenges(): React.ReactElement {
  return (
    <AppShell>
      <div className="px-4 lg:px-8 py-6">
        <h1 className="pb-2 text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
          Challenges
        </h1>
        <p className="text-sm">Pick an activity to earn points</p>

        <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Tile
            to="/me/recycling-log"
            emoji="🗓️"
            title="Recycling Log"
            desc="View your calendar & history; log an activity"
          />
          <Tile
            to="/me/minigame"
            emoji="🎮"
            title="Minigame"
            desc="MCQs learning game"
          />
          <Tile
            to="/me/events"
            emoji="📅"
            title="Events"
            desc="Join current and upcoming events"
          />
          <Tile
            to="/me/bingo"
            emoji="🟩"
            title="BinGo"
            desc="Complete objectives on a 5×5 board"
          />
        </div>

        <div className="mt-8">
          <Outlet />
        </div>
      </div>
    </AppShell>
  );
}
