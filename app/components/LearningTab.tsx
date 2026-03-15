'use client';

import { useMemo } from 'react';
import { WeekRecord } from '@/app/lib/types';
import { generateLearningSummary, parseDate } from '@/app/lib/utils';
import { BookOpen } from 'lucide-react';

interface LearningTabProps {
  weeks: WeekRecord[];
}

export default function LearningTab({ weeks }: LearningTabProps) {
  const summary = useMemo(() => generateLearningSummary(weeks), [weeks]);

  const totalMinutes = useMemo(
    () => weeks.reduce((acc, w) => acc + w.days.reduce((a, d) => a + d.minutes, 0), 0),
    [weeks]
  );

  const studiedDays = useMemo(
    () => weeks.reduce((acc, w) => acc + w.days.filter((d) => d.minutes > 0).length, 0),
    [weeks]
  );

  const weeksWithTheme = weeks.filter((w) => w.themes && w.themes.length > 0);

  // ── Empty state ────────────────────────────────────────
  if (totalMinutes === 0 && weeksWithTheme.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-44 gap-3">
        <div className="w-10 h-10 rounded-full bg-[#F0F1F3] flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-[#C4C9D4]" />
        </div>
        <p className="text-sm text-[#9AA0A6]">まだ学習記録がありません</p>
        <p className="text-xs text-[#C4C9D4] mt-0.5">
          記録タブで学習内容を入力すると、ここに表示されます
        </p>
      </div>
    );
  }

  const totalHours   = Math.floor(totalMinutes / 60);
  const leftoverMins = totalMinutes % 60;

  return (
    <div className="space-y-8">

      {/* ── Hero stats ────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-8">
        <div>
          <p className="text-[11px] font-medium text-[#9AA0A6] uppercase tracking-wider mb-1">
            総学習時間
          </p>
          <div className="flex items-baseline gap-0.5">
            <span className="text-[40px] font-semibold text-[#111318] leading-none tabular-nums">
              {totalHours}
            </span>
            <span className="text-base text-[#9AA0A6] ml-0.5">h</span>
            <span className="text-[40px] font-semibold text-[#111318] leading-none tabular-nums ml-2">
              {leftoverMins}
            </span>
            <span className="text-base text-[#9AA0A6] ml-0.5">m</span>
          </div>
        </div>
        <div>
          <p className="text-[11px] font-medium text-[#9AA0A6] uppercase tracking-wider mb-1">
            学習日数
          </p>
          <div className="flex items-baseline gap-0.5">
            <span className="text-[40px] font-semibold text-[#111318] leading-none tabular-nums">
              {studiedDays}
            </span>
            <span className="text-base text-[#9AA0A6] ml-0.5">日</span>
          </div>
        </div>
      </div>

      {/* ── Category breakdown ────────────────────────────── */}
      {summary.length > 0 && (
        <>
          <div className="border-t border-[#F0F1F3]" />
          <div>
            <h3 className="text-[11px] font-medium text-[#9AA0A6] uppercase tracking-wider mb-5">
              学習カテゴリ
            </h3>
            <div className="space-y-5">
              {summary.map((cat, idx) => {
                const pct = totalMinutes > 0 ? (cat.totalMinutes / totalMinutes) * 100 : 0;
                const h   = Math.floor(cat.totalMinutes / 60);
                const m   = cat.totalMinutes % 60;
                return (
                  <div key={idx}>
                    <div className="flex items-baseline justify-between mb-1.5">
                      <span className="text-sm font-medium text-[#111318]">{cat.category}</span>
                      <span className="text-xs text-[#9AA0A6] tabular-nums">
                        {h > 0 ? `${h}h ` : ''}{m}m
                      </span>
                    </div>

                    {/* Progress bar */}
                    <div className="h-[3px] bg-[#ECEEF0] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#1A72E8] rounded-full transition-all duration-500"
                        style={{ width: `${pct.toFixed(1)}%` }}
                      />
                    </div>

                    {/* Keyword tags */}
                    {cat.items.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {cat.items.map((item, i) => (
                          <span
                            key={i}
                            className="px-2 py-0.5 bg-[#F0F1F3] text-[#5F6368] text-[11px] rounded-full"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* ── Weekly theme timeline ─────────────────────────── */}
      {weeksWithTheme.length > 0 && (
        <>
          <div className="border-t border-[#F0F1F3]" />
          <div>
            <h3 className="text-[11px] font-medium text-[#9AA0A6] uppercase tracking-wider mb-5">
              週次テーマ
            </h3>
            <div className="space-y-5">
              {weeksWithTheme.map((week) => {
                const start = parseDate(week.weekStart);
                const end   = new Date(start);
                end.setDate(end.getDate() + 6);
                const rangeLabel = `${start.getMonth() + 1}/${start.getDate()}〜${end.getMonth() + 1}/${end.getDate()}`;

                return (
                  <div key={week.weekStart} className="flex gap-4 items-start">
                    <div className="flex flex-wrap gap-1.5 flex-shrink-0 mt-0.5">
                      {week.themes && week.themes.map((theme, idx) => {
                        const badgeClass =
                          theme === 'Knowledge'
                            ? 'bg-[#EBF4FF] text-[#1A72E8]'
                            : theme === 'Vibe Coding'
                            ? 'bg-[#F3EFFE] text-[#7C3AED]'
                            : 'bg-[#F0F1F3] text-[#5F6368]';
                        return (
                          <span
                            key={idx}
                            className={`
                              inline-block
                              px-2.5 py-0.5 rounded-full text-[11px] font-medium
                              ${badgeClass}
                            `}
                          >
                            {theme}
                          </span>
                        );
                      })}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] text-[#9AA0A6] mb-1 tabular-nums">{rangeLabel}</p>
                      {week.todoMemo && (
                        <div className="mb-2">
                          <p className="text-[11px] font-medium text-[#9AA0A6] uppercase tracking-wider mb-0.5">
                            やること
                          </p>
                          <p className="text-sm text-[#5F6368] leading-relaxed">
                            {week.todoMemo}
                          </p>
                        </div>
                      )}
                      {week.achievementMemo && (
                        <div>
                          <p className="text-[11px] font-medium text-[#9AA0A6] uppercase tracking-wider mb-0.5">
                            振り返り
                          </p>
                          <p className="text-sm text-[#5F6368] leading-relaxed">
                            {week.achievementMemo}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

    </div>
  );
}
