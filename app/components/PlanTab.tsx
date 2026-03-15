'use client';

import { useState, useMemo } from 'react';
import { WeekRecord, WeekTheme } from '@/app/lib/types';
import { parseDate, generateWeekSummary } from '@/app/lib/utils';
import { Target, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';

interface PlanTabProps {
  weeks: WeekRecord[];
  onUpdate: (weeks: WeekRecord[]) => void;
}

// Theme definitions: label → accent color classes
const THEMES: { value: WeekTheme | ''; label: string; active: string }[] = [
  { value: 'Knowledge',   label: 'Knowledge',   active: 'bg-[#1A72E8] text-white' },
  { value: 'Vibe Coding', label: 'Vibe Coding', active: 'bg-[#7C3AED] text-white' },
  { value: '',            label: '未設定',       active: 'bg-[#3C3C3C] text-white' },
];

export default function PlanTab({ weeks, onUpdate }: PlanTabProps) {
  const [expandedWeeks, setExpandedWeeks] = useState<Set<string>>(new Set());

  const toggleWeek = (weekStart: string) => {
    const newExpanded = new Set(expandedWeeks);
    if (newExpanded.has(weekStart)) {
      newExpanded.delete(weekStart);
    } else {
      newExpanded.add(weekStart);
    }
    setExpandedWeeks(newExpanded);
  };

  const handleWeekUpdate = (weekStart: string, updates: Partial<WeekRecord>) => {
    onUpdate(
      weeks.map((w) => (w.weekStart === weekStart ? { ...w, ...updates } : w))
    );
  };

  const getWeekRangeLabel = (week: WeekRecord) => {
    const start = parseDate(week.weekStart);
    const end = new Date(start);
    end.setDate(end.getDate() + 6);
    return `${start.getMonth() + 1}月${start.getDate()}日 〜 ${end.getMonth() + 1}月${end.getDate()}日`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-semibold text-[#111318] leading-tight">週の計画管理</h2>
        <p className="text-sm text-[#9AA0A6] mt-1">
          各週のテーマ、やること、達成メモを設定・管理できます
        </p>
      </div>

      {/* Week plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {weeks.map((week) => {
          const rangeLabel = getWeekRangeLabel(week);
          const hasContent = (week.themes && week.themes.length > 0) || week.todoMemo || week.achievementMemo;
          const isExpanded = expandedWeeks.has(week.weekStart);
          const weekSummary = useMemo(() => generateWeekSummary(week), [week]);

          return (
            <div
              key={week.weekStart}
              className={`bg-white border rounded-xl overflow-hidden transition-all duration-200 ${
                hasContent 
                  ? 'border-[#1A72E8] shadow-sm' 
                  : 'border-[#E5E7EB]'
              }`}
            >
              {/* Week header button */}
              <button
                onClick={() => toggleWeek(week.weekStart)}
                className={`w-full flex items-center justify-between p-3 hover:bg-[#F7F8FA] transition-colors duration-150 ${
                  hasContent ? 'bg-[#F0F7FF]' : ''
                }`}
              >
                <div className="flex items-center gap-2.5 flex-1 text-left min-w-0">
                  <div className="flex-shrink-0">
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 text-[#9AA0A6]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#9AA0A6]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5 flex-wrap">
                      <h3 className="text-sm font-semibold text-[#111318] truncate">{rangeLabel}</h3>
                      {week.themes && week.themes.length > 0 && week.themes.map((theme, idx) => (
                        <span key={idx} className={`px-2 py-0.5 rounded-full text-[10px] font-medium flex-shrink-0 ${
                          theme === 'Knowledge'
                            ? 'bg-[#EBF4FF] text-[#1A72E8]'
                            : theme === 'Vibe Coding'
                            ? 'bg-[#F3EFFE] text-[#7C3AED]'
                            : 'bg-[#F0F1F3] text-[#5F6368]'
                        }`}>
                          {theme}
                        </span>
                      ))}
                    </div>
                    {weekSummary && weekSummary !== 'まだ学習記録がありません' && (
                      <p className="text-xs text-[#5F6368] leading-relaxed line-clamp-2">
                        {weekSummary}
                      </p>
                    )}
                  </div>
                  {hasContent && (
                    <div className="flex items-center gap-1 text-[#1A72E8] flex-shrink-0 ml-2">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </button>

              {/* Accordion content */}
              {isExpanded && (
                <div className="px-4 pb-5 pt-3 border-t border-[#F0F1F3]">
                  <div className="space-y-5">
                    {/* Theme */}
                    <div>
                      <label className="block text-[11px] font-medium text-[#9AA0A6] uppercase tracking-wider mb-3">
                        今週のテーマ（複数選択可）
                      </label>
                      <div className="flex gap-2 flex-wrap">
                        {THEMES.filter(t => t.value !== '').map(({ value, label, active }) => {
                          const isSelected = week.themes && week.themes.includes(value as WeekTheme);
                          return (
                            <button
                              key={value}
                              onClick={(e) => {
                                e.stopPropagation();
                                const currentThemes = week.themes || [];
                                const newThemes = isSelected
                                  ? currentThemes.filter(t => t !== value)
                                  : [...currentThemes, value as WeekTheme];
                                handleWeekUpdate(week.weekStart, { themes: newThemes });
                              }}
                              className={`
                                px-4 py-2 rounded-full text-sm font-medium
                                transition-colors duration-150
                                ${isSelected
                                  ? active
                                  : 'bg-[#F0F1F3] text-[#5F6368] hover:bg-[#E5E7EB]'
                                }
                              `}
                            >
                              {isSelected && '✓ '}{label}
                            </button>
                          );
                        })}
                      </div>
                      {week.themes && week.themes.length > 0 && (
                        <p className="text-xs text-[#9AA0A6] mt-2">
                          選択中: {week.themes.join('、')}
                        </p>
                      )}
                    </div>

                    {/* Todo memo */}
                    <div>
                      <label className="block text-[11px] font-medium text-[#9AA0A6] uppercase tracking-wider mb-2">
                        今週やること
                      </label>
                      <textarea
                        value={week.todoMemo || ''}
                        onChange={(e) => handleWeekUpdate(week.weekStart, { todoMemo: e.target.value })}
                        onClick={(e) => e.stopPropagation()}
                        placeholder="今週取り組むこと、目標、やるべきことを書く…"
                        rows={3}
                        className="
                          w-full px-0 py-2
                          text-[15px] leading-relaxed text-[#111318]
                          placeholder:text-[#C4C9D4]
                          bg-transparent resize-none
                          border-0 border-b border-[#E5E7EB]
                          focus:border-[#1A72E8]
                          transition-colors duration-150
                        "
                      />
                    </div>

                    {/* Achievement memo */}
                    <div>
                      <label className="block text-[11px] font-medium text-[#9AA0A6] uppercase tracking-wider mb-2">
                        週の振り返り・達成メモ
                      </label>
                      <textarea
                        value={week.achievementMemo}
                        onChange={(e) => handleWeekUpdate(week.weekStart, { achievementMemo: e.target.value })}
                        onClick={(e) => e.stopPropagation()}
                        placeholder="今週の振り返り、学んだこと、次週に向けて…"
                        rows={3}
                        className="
                          w-full px-0 py-2
                          text-[15px] leading-relaxed text-[#111318]
                          placeholder:text-[#C4C9D4]
                          bg-transparent resize-none
                          border-0 border-b border-[#E5E7EB]
                          focus:border-[#1A72E8]
                          transition-colors duration-150
                        "
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
