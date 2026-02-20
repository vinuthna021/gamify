'use client';

type Props = { current: number; level: number; xpToNext?: number };

const XP_FOR_LEVEL = (l: number) => 100 + (l - 1) * 50;

export function XPBar({ current, level, xpToNext = XP_FOR_LEVEL(level) }: Props) {
  const progress = Math.min(100, (current / xpToNext) * 100);
  return (
    <div className="rounded-xl bg-dark-card border border-dark-border p-3">
      <div className="flex justify-between text-sm mb-1">
        <span className="text-dark-accent font-semibold">Level {level}</span>
        <span className="text-zinc-400">{current} / {xpToNext} XP</span>
      </div>
      <div className="h-2 rounded-full bg-dark-border overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-dark-accent to-purple-500 progress-bar"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
