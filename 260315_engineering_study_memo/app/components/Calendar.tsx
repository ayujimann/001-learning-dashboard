'use client';

import { DayRecord, WeekRecord } from '@/app/lib/types';
import { getIntensityLevel, formatDate, parseDate } from '@/app/lib/utils';
import { START_DATE, END_DATE } from '@/app/lib/utils';

interface CalendarProps {
  weeks: WeekRecord[];
  selectedDate: string | null;
  onDateClick: (date: string) => void;
}

export default function Calendar({ weeks, selectedDate, onDateClick }: CalendarProps) {
  // すべての日付をフラットな配列に変換
  const allDays: (DayRecord & { weekStart: string })[] = [];
  weeks.forEach(week => {
    week.days.forEach(day => {
      allDays.push({ ...day, weekStart: week.weekStart });
    });
  });

  // 曜日のラベル（月曜始まり）
  const dayLabels = ['月', '火', '水', '木', '金', '土', '日'];

  // 月のラベルを生成（期間内の各月の最初の日を取得）
  const monthLabels: { date: Date; label: string }[] = [];
  const currentMonth = new Date(START_DATE);
  while (currentMonth <= END_DATE) {
    const firstDayOfMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1);
    if (firstDayOfMonth >= START_DATE && firstDayOfMonth <= END_DATE) {
      monthLabels.push({
        date: firstDayOfMonth,
        label: `${firstDayOfMonth.getMonth() + 1}月`,
      });
    }
    currentMonth.setMonth(currentMonth.getMonth() + 1);
  }

  // 日付の位置を計算（週の開始日からのオフセット）
  function getDayOffset(date: string): number {
    const dateObj = parseDate(date);
    const weekStart = allDays.find(d => d.date === date)?.weekStart;
    if (!weekStart) return 0;
    const weekStartObj = parseDate(weekStart);
    const diff = Math.floor((dateObj.getTime() - weekStartObj.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  }

  // 月の開始位置を計算
  function getMonthOffset(monthDate: Date): number {
    const firstDay = allDays.find(d => {
      const dDate = parseDate(d.date);
      return dDate.getMonth() === monthDate.getMonth() && dDate.getFullYear() === monthDate.getFullYear();
    });
    if (!firstDay) return 0;
    const weekStart = parseDate(firstDay.weekStart);
    const dayOffset = getDayOffset(firstDay.date);
    const weekIndex = weeks.findIndex(w => w.weekStart === firstDay.weekStart);
    return weekIndex * 7 + dayOffset;
  }

  const getColorClass = (minutes: number) => {
    const level = getIntensityLevel(minutes);
    if (level === 0) return 'bg-gray-100';
    if (level === 1) return 'bg-learning-blue-200';
    if (level === 2) return 'bg-learning-blue-300';
    if (level === 3) return 'bg-learning-blue-400';
    return 'bg-learning-blue-500';
  };

  return (
    <div className="w-full overflow-x-auto pb-4">
      <div className="inline-block min-w-full">
        {/* 月のラベル */}
        <div className="relative h-8 mb-2">
          {monthLabels.map((month, idx) => {
            const offset = getMonthOffset(month.date);
            return (
              <div
                key={idx}
                className="absolute text-sm text-gray-600 font-medium"
                style={{ left: `${(offset / allDays.length) * 100}%` }}
              >
                {month.label}
              </div>
            );
          })}
        </div>

        {/* カレンダーグリッド */}
        <div className="flex gap-1">
          {/* 曜日ラベル */}
          <div className="flex flex-col gap-1 pr-2">
            {dayLabels.map((label, idx) => (
              <div
                key={idx}
                className="w-8 h-8 flex items-center justify-center text-xs text-gray-500 font-medium"
              >
                {idx % 2 === 0 ? label : ''}
              </div>
            ))}
          </div>

          {/* 週ごとのグリッド */}
          <div className="flex gap-1 flex-1">
            {weeks.map((week, weekIdx) => (
              <div key={week.weekStart} className="flex flex-col gap-1">
                {[0, 1, 2, 3, 4, 5, 6].map(dayOffset => {
                  const targetDate = new Date(parseDate(week.weekStart));
                  targetDate.setDate(targetDate.getDate() + dayOffset);
                  const dateStr = formatDate(targetDate);
                  const day = week.days.find(d => d.date === dateStr);
                  
                  // 期間外の日は表示しない
                  if (!day || targetDate < START_DATE || targetDate > END_DATE) {
                    return <div key={dayOffset} className="w-8 h-8" />;
                  }

                  const minutes = day.minutes;
                  const isSelected = selectedDate === dateStr;
                  const level = getIntensityLevel(minutes);

                  return (
                    <button
                      key={dayOffset}
                      onClick={() => onDateClick(dateStr)}
                      className={`
                        w-8 h-8 rounded-sm transition-all duration-200
                        ${getColorClass(minutes)}
                        ${isSelected ? 'ring-2 ring-learning-blue-600 ring-offset-2' : ''}
                        hover:scale-110 hover:shadow-md
                        ${level === 0 ? 'hover:bg-gray-200' : ''}
                      `}
                      title={`${dateStr}: ${minutes}分`}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* 凡例 */}
        <div className="flex items-center gap-4 mt-4 text-xs text-gray-600">
          <span>少ない</span>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-sm bg-gray-100" />
            <div className="w-3 h-3 rounded-sm bg-learning-blue-200" />
            <div className="w-3 h-3 rounded-sm bg-learning-blue-300" />
            <div className="w-3 h-3 rounded-sm bg-learning-blue-400" />
            <div className="w-3 h-3 rounded-sm bg-learning-blue-500" />
          </div>
          <span>多い</span>
        </div>
      </div>
    </div>
  );
}
