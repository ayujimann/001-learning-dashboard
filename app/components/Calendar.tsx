'use client';

import { WeekRecord } from '@/app/lib/types';
import { getIntensityLevel, formatDate, parseDate, START_DATE, END_DATE } from '@/app/lib/utils';

// Desaturated slate-navy heat progression — no Google blue
const HEAT = ['#EBEBEA', '#C8CEDC', '#8E9BB6', '#4E6090', '#243870'] as const;

const DAY_LABELS        = ['月', '火', '水', '木', '金', '土', '日'];
const VISIBLE_DAY_IDX   = new Set([0, 2, 4, 6]); // Mon, Wed, Fri, Sun

const CELL = 13;
const GAP  = 3;

interface CalendarProps {
  weeks: WeekRecord[];
  selectedDate: string | null;
  onDateClick: (date: string) => void;
}

export default function Calendar({ weeks, selectedDate, onDateClick }: CalendarProps) {
  const today = getTodayLocal();

  return (
    <div className="calendar-scroll w-full overflow-x-auto pb-1">
      <div style={{ display: 'inline-flex', flexDirection: 'column', gap: 5 }}>

        {/* Month labels */}
        <div style={{ display: 'flex', marginLeft: 28, gap: GAP }}>
          {weeks.map((week, idx) => {
            const label = getMonthLabel(week, idx);
            return (
              <div key={week.weekStart} style={{ width: CELL, position: 'relative', overflow: 'visible', flexShrink: 0 }}>
                {label && (
                  <span style={{ position: 'absolute', left: 0, top: 0, fontSize: 10, fontWeight: 500, color: '#C0C0BC', whiteSpace: 'nowrap', lineHeight: 1, userSelect: 'none' }}>
                    {label}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Grid */}
        <div style={{ display: 'flex', gap: GAP }}>

          {/* Day-of-week labels */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: GAP, width: 24, paddingRight: 4 }}>
            {DAY_LABELS.map((label, idx) => (
              <div key={idx} style={{ width: 20, height: CELL, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', fontSize: 9, color: '#C8C8C4', userSelect: 'none' }}>
                {VISIBLE_DAY_IDX.has(idx) ? label : ''}
              </div>
            ))}
          </div>

          {/* Week columns */}
          {weeks.map((week) => (
            <div key={week.weekStart} style={{ display: 'flex', flexDirection: 'column', gap: GAP, flexShrink: 0 }}>
              {[0, 1, 2, 3, 4, 5, 6].map((offset) => {
                const target  = new Date(parseDate(week.weekStart));
                target.setDate(target.getDate() + offset);
                const dateStr = formatDate(target);

                if (target < START_DATE || target > END_DATE) {
                  return <div key={offset} style={{ width: CELL, height: CELL, flexShrink: 0 }} />;
                }

                const dayRecord  = week.days.find((d) => d.date === dateStr) ?? { date: dateStr, memo: '', minutes: 0 };
                const level      = getIntensityLevel(dayRecord.minutes);
                const isSelected = selectedDate === dateStr;
                const isToday    = dateStr === today;

                return (
                  <button
                    key={offset}
                    onClick={() => onDateClick(dateStr)}
                    title={dayRecord.minutes > 0 ? `${dateStr}  ${dayRecord.minutes}分` : `${dateStr}  未記録`}
                    style={{
                      width: CELL,
                      height: CELL,
                      flexShrink: 0,
                      backgroundColor: HEAT[level],
                      border: isSelected
                        ? '2px solid #222'
                        : isToday
                        ? '1.5px solid #BBBBB5'
                        : '2px solid transparent',
                      borderRadius: 2,
                      padding: 0,
                      cursor: 'pointer',
                      transition: 'opacity 120ms',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.65'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
                  />
                );
              })}
            </div>
          ))}
        </div>

        {/* Legend — just squares, no text */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 3, marginLeft: 28, marginTop: 2 }}>
          {HEAT.map((color, idx) => (
            <div key={idx} style={{ width: 9, height: 9, backgroundColor: color, borderRadius: 1 }} />
          ))}
        </div>

      </div>
    </div>
  );
}

function getMonthLabel(week: WeekRecord, weekIndex: number): string | null {
  if (weekIndex === 0 && week.days.length > 0) {
    const d = parseDate(week.days[0].date);
    return `${d.getMonth() + 1}月`;
  }
  for (const day of week.days) {
    const d = parseDate(day.date);
    if (d.getDate() === 1) return `${d.getMonth() + 1}月`;
  }
  return null;
}

function getTodayLocal(): string {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
}
