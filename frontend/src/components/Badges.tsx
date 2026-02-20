'use client';

type Props = { badges: string[] };

const BADGE_EMOJI: Record<string, string> = {
  first_win: '🏆',
  streak_3: '🔥',
  streak_7: '⭐',
  level_5: '🎯',
  perfect_score: '💯',
  coder: '👨‍💻',
  learner: '📚',
};

export function Badges({ badges }: Props) {
  if (!badges?.length) return <span className="text-zinc-500 text-sm">No badges yet. Play games to earn!</span>;
  return (
    <div className="flex flex-wrap gap-2">
      {badges.map((b) => (
        <span
          key={b}
          className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-dark-card border border-dark-border text-sm"
          title={b}
        >
          {BADGE_EMOJI[b] || '🏅'} {b.replace(/_/g, ' ')}
        </span>
      ))}
    </div>
  );
}
