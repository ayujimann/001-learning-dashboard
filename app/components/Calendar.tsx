'use client';

import { WeekRecord } from '@/app/lib/types';
import { getIntensityLevel, formatDate, parseDate, START_DATE, END_DATE } from '@/app/lib/utils';

// Desaturated slate-navy heat progression — no Google blue
const HEAT = ['#EBEBEA', '#C8CEDC', '#8E9BB6', '#4E6090', '#243870'] as const;

const CELL = 20;
const GAP  = 5;

interface CalendarProps {
  weeks: WeekRecord[];
  selectedDate: string | null;
  onDateClick: (date: string) => void;
}

export default function Calendar({ weeks, selectedDate, onDateClick }: CalendarProps) {
  const today = getTodayLocal();

  return (
    <div className="calendar-scroll w-full overflow-y-auto pb-1" style={{ maxHeight: 'calc(100vh - 200px)' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: GAP }}>
        {weeks.map((week) => {
          const weekStartDate = parseDate(week.weekStart);
          
          return (
            <div 
              key={week.weekStart} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: 0,
                height: CELL,
                minHeight: CELL,
              }}
            >
              {/* 週のグリッド */}
              <div style={{ 
                display: 'flex', 
                gap: GAP, 
                width: '100%',
                alignItems: 'center',
                height: CELL,
              }}>
                {[0, 1, 2, 3, 4, 5, 6].map((offset) => {
                  const target = new Date(weekStartDate);
                  target.setDate(target.getDate() + offset);
                  target.setHours(0, 0, 0, 0);
                  const dateStr = formatDate(target);

                  // 期間外の日は表示しない（日付の数値比較）
                  const targetNum = target.getTime();
                  const startNum = START_DATE.getTime();
                  const endNum = END_DATE.getTime();
                  if (targetNum < startNum || targetNum > endNum) {
                    return <div key={offset} style={{ width: CELL, height: CELL, flexShrink: 0 }} />;
                  }

                  const dayRecord = week.days.find((d) => d.date === dateStr) ?? { date: dateStr, plan: '', memo: '', minutes: 0 };
                  const level = getIntensityLevel(dayRecord.minutes);
                  const isSelected = selectedDate === dateStr;
                  const isToday = dateStr === today;
                  const hasPlan = !!dayRecord.plan && dayRecord.plan.trim().length > 0;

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
                        position: 'relative',
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.opacity = '0.65'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.opacity = '1'; }}
                    >
                      {hasPlan && (
                        <span
                          style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: 0,
                            height: 0,
                            borderTop: '6px solid #243870', // 予定ありを示す紺色の三角
                            borderRight: '6px solid transparent',
                          }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function getTodayLocal(): string {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
}
