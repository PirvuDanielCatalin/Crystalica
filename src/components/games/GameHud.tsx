// src/components/games/GameHud.tsx
export interface HudStat {
  label: string;
  value: string | number;
}

interface GameHudProps {
  stats: HudStat[];
  progress: number;
  progressLabel: string;
}

export default function GameHud({ stats, progress, progressLabel }: GameHudProps) {
  const clamped = Math.max(0, Math.min(100, progress));

  return (
    <div className="game-hud">
      <div className="game-hud-stats">
        {stats.map((stat) => (
          <div key={stat.label} className="game-stat">
            <span className="game-stat-label">{stat.label}</span>
            <span className="game-stat-value">{stat.value}</span>
          </div>
        ))}
      </div>
      <div className="game-progress-wrap">
        <div
          className="game-progress"
          role="progressbar"
          aria-label={progressLabel}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(clamped)}
        >
          <span className="game-progress-fill" style={{ width: `${clamped}%` }} />
        </div>
        <span className="game-progress-text">{Math.round(clamped)}%</span>
      </div>
    </div>
  );
}
