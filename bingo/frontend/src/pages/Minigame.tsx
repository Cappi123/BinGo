import React from "react";
import { Link, Outlet } from "react-router-dom";
import AppShell from "../components/AppShell";

function Tile({
  to,
  title,
  desc,
}: {
  to: string;
  title: string;
  desc: string;
}) {
  return (
    <Link
      to={to}
      className="block rounded-2xl border border-slate-200 bg-white p-6 hover:border-emerald-400 transition dark:bg-zinc-800"
    >
      <h3 className="text-lg font-semibold text-slate-600 dark:text-white">{title}</h3>
      <p className="text-sm text-slate-600 mt-1 dark:text-white">{desc}</p>
    </Link>
  );
}

export default function Minigame(): React.ReactElement {
  return (
    <AppShell>
      <div className="px-4 lg:px-8 py-6">
        <h1 className="pb-2 text-2xl md:text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-500 bg-clip-text text-transparent">
          Minigames
        </h1>
        <p className="text-sm text-slate-600 mb-6 dark:text-white">Select a quiz to play</p>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Tile to="/me/minigame/quiz/1" title="Game 1" desc="E-waste Quiz" />
          <Tile to="/me/minigame/quiz/2" title="Game 2" desc="Plastic Sorting" />
          <Tile to="/me/minigame/quiz/3" title="Game 3" desc="Paper Recycling" />
          <Tile to="/me/minigame/quiz/4" title="Game 4" desc="Metal vs Glass" />
        </div>

        <div className="mt-8">
          <Outlet />
        </div>
      </div>
    </AppShell>
  );
}
