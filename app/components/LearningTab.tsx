'use client';

import { useMemo } from 'react';
import { WeekRecord } from '@/app/lib/types';
import { generateLearningSummary, generateLearnedSummary, generateTodoSummary, parseDate } from '@/app/lib/utils';
import { BookOpen } from 'lucide-react';

interface LearningTabProps {
  weeks: WeekRecord[];
}

export default function LearningTab({ weeks }: LearningTabProps) {
  const summary = useMemo(() => generateLearningSummary(weeks), [weeks]);
  const learnedSummary = useMemo(() => generateLearnedSummary(weeks), [weeks]);
  const todoSummary = useMemo(() => generateTodoSummary(weeks), [weeks]);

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

      {/* ── 学んだことの要約 ────────────────────────────── */}
      {learnedSummary.length > 0 && (
        <>
          <div className="border-t border-[#F0F1F3]" />
          <div>
            <h3 className="text-[11px] font-medium text-[#9AA0A6] uppercase tracking-wider mb-5">
              学んだこと
            </h3>
            <div className="space-y-6">
              {learnedSummary.map((category, idx) => (
                <div key={idx}>
                  <h4 className="text-sm font-semibold text-[#111318] mb-3">
                    {category.category}
                  </h4>
                  <div className="space-y-2">
                    {category.items.map((item, itemIdx) => (
                      <div key={itemIdx} className="flex items-start gap-3">
                        <span className="text-[#C4C9D4] text-xs mt-0.5">・</span>
                        <p className="text-sm text-[#5F6368] leading-relaxed flex-1">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* ── やりたいことの要約 ────────────────────────────── */}
      {todoSummary.length > 0 && (
        <>
          <div className="border-t border-[#F0F1F3]" />
          <div>
            <h3 className="text-[11px] font-medium text-[#9AA0A6] uppercase tracking-wider mb-5">
              やりたいこと
            </h3>
            <div className="space-y-6">
              {todoSummary.map((category, idx) => (
                <div key={idx}>
                  <h4 className="text-sm font-semibold text-[#111318] mb-3">
                    {category.category}
                  </h4>
                  <div className="space-y-2">
                    {category.items.map((item, itemIdx) => (
                      <div key={itemIdx} className="flex items-start gap-3">
                        <span className="text-[#C4C9D4] text-xs mt-0.5">・</span>
                        <p className="text-sm text-[#5F6368] leading-relaxed flex-1">
                          {item}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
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
