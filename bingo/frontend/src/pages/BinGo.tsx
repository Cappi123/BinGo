import React, { useState } from 'react';
import AppShell from '../components/AppShell';
import { useBingoCard } from '../lib/hooks';
import type { bingoLoader } from '../lib/loaders';
import { useLoaderData } from 'react-router-dom';

const iconMapper: Record<string, string> = {
  'gained': '',
  'attendance': '🎟️',
  'score': '💯',
  'completions': '',
  'paper': '📄',
  'plastic': '🧴',
  'glass': '🍾',
  'metal': '🥫',
  'e-waste': '📱',
  'lamps': '💡',
  'any': '🚮',
  'points': '⭐',
  'event': '🎉',
  'minigame': '🕹️',
  'recycling': '♻️',
};

function Header({ title }: { title: string }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-500 bg-clip-text text-transparent">
        {title}
      </h1>
      <p className="text-sm text-slate-600 dark:text-white">Complete objectives on a 5×5 board</p>
    </div>
  )
}

export default function Bingo(): React.ReactElement {
  const initialData = useLoaderData() as Awaited<
    ReturnType<ReturnType<typeof bingoLoader>>
  >;
  const { data: board, isLoading, isError, error } = useBingoCard(initialData);
  const [hoveredTile, setHoveredTile] = useState<{ row: number; col: number } | null>(null);
  const date = new Date();
  const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const title = board?.bingoCard.title || `${monthNames[date.getMonth()]} ${date.getFullYear()} Bingo`;
  const squares = board?.bingoCard.squares || [];
  const colorMap: Record<string, string> = {
    'points': 'bg-yellow-300/20 dark:bg-yellow-300/10',
    'event': 'bg-blue-300/20 dark:bg-blue-300/10',
    'minigame': 'bg-purple-300/20 dark:bg-purple-300/10',
    'recycling': 'bg-green-300/20 dark:bg-green-300/10',
  }

  const handleTileHover = (row: number, col: number) => {
    setHoveredTile(hoveredTile ? null : { row, col });
  }

  if (isLoading) {
    return (
      <AppShell>
        <Header title={title} />
        <div className="p-8 text-center">
          <p>Loading Bingo card...</p>
        </div>
      </AppShell>
    );
  }

  if (isError) {
    return (
      <AppShell>
        <Header title={title} />
        <div className="p-8 text-center text-red-600">
          <p>Error loading Bingo card: {error?.message}</p>
        </div>
      </AppShell>
    );
  }

  if (squares.length === 0) {
    return (
      <AppShell>
        <Header title={title} />
        <div className="p-8 text-center">
          <p>No Bingo card available. Please try again later.</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="px-4 lg:px-16 py-6">
        <Header title={title} />

        <div className="grid grid-cols-5 gap-4 mt-6">
          {board && squares.map((sq, index) => (
            <div
              key={index}
              onMouseEnter={() => handleTileHover(sq.row, sq.column)}
              onMouseLeave={() => handleTileHover(sq.row, sq.column)}
              className={`aspect-square flex items-center justify-center rounded-lg border lg:p-4 cursor-pointer transition-all 
            ${sq.isCompleted ? 'bg-emerald-500 text-white' : `${colorMap[sq.category]} text-slate-600 dark:text-slate-300`}
          `}
            >
              <div className="flex flex-col items-center text-center">
                <p className="hidden lg:block">
                  {sq.isFreeSpace ? "FREE" : sq.description}
                </p>
                <p className="lg:hidden">
                  {sq.isFreeSpace ? "FREE" : `${iconMapper[sq.category]}${sq.subcategory ? iconMapper[sq.subcategory] : ''}` || '❓'}
                </p>
                <div className="text-sm mt-2">
                  <p className="hidden lg:block">
                    {
                      sq.isCompleted
                        ? "Completed"
                        : "Progress:" + ` ${sq.progress} / ${sq.target}`
                    }
                  </p>
                  <p className="lg:hidden">
                    {
                      sq.isCompleted
                        ? "✅"
                        : `${sq.progress}/${sq.target}`
                    }
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>

  );
}
