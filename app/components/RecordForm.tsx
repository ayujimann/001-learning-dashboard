'use client';

import { DayRecord, WeekRecord } from '@/app/lib/types';
import { parseDate, findWeekForDate } from '@/app/lib/utils';
import { Calendar } from 'lucide-react';

interface RecordFormProps {
  selectedDate: string | null;
  weeks: WeekRecord[];
  onUpdate: (weeks: WeekRecord[]) => void;
}

const DOW_JA       = ['日', '月', '火', '水', '木', '金', '土'];
const TIME_PRESETS = [30, 60, 90, 120] as const;

const lbl: React.CSSProperties = { display: 'block', fontSize: 11, color: '#ADADAA', marginBottom: 6 };

const inputBase = `
  w-full px-0 py-2
  text-[15px] leading-relaxed text-[#111]
  placeholder:text-[#D4D4D0]
  bg-transparent resize-none
  border-0 border-b border-[#E6E6E2]
  focus:border-[#333]
  transition-colors duration-150
`;

export default function RecordForm({ selectedDate, weeks, onUpdate }: RecordFormProps) {
  if (!selectedDate) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 176, gap: 10 }}>
        <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#F2F2F0', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Calendar size={16} color="#C8C8C4" />
        </div>
        <p style={{ fontSize: 13, color: '#ADADAA' }}>カレンダーから日付を選択してください</p>
      </div>
    );
  }

  const dateObj = parseDate(selectedDate);
  const week    = findWeekForDate(selectedDate, weeks);
  const day     = week?.days.find((d) => d.date === selectedDate);

  if (!day || !week) return null;

  const updateDay = (updates: Partial<DayRecord>) => {
    onUpdate(weeks.map((w) =>
      w.weekStart === week.weekStart
        ? { ...w, days: w.days.map((d) => (d.date === selectedDate ? { ...d, ...updates } : d)) }
        : w
    ));
  };

  const dateLabel = `${dateObj.getMonth() + 1}月${dateObj.getDate()}日（${DOW_JA[dateObj.getDay()]}）`;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

      {/* Date header */}
      <div>
        <h3 style={{ fontSize: 19, fontWeight: 600, color: '#111', lineHeight: 1.3, letterSpacing: '-0.01em' }}>
          {dateLabel}
        </h3>
        <p style={{ fontSize: 11, color: '#C0C0BC', marginTop: 3, fontVariantNumeric: 'tabular-nums' }}>
          {selectedDate}
        </p>
      </div>

      {/* Memo */}
      <div>
        <label style={lbl}>今日の学習メモ</label>
        <textarea
          value={day.memo}
          onChange={(e) => updateDay({ memo: e.target.value })}
          placeholder="学んだこと、気づき、取り組んだことを書く…"
          rows={5}
          className={inputBase}
        />
      </div>

      {/* Study time */}
      <div>
        <label style={lbl}>学習時間</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>

          <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
            <input
              type="number"
              value={day.minutes || ''}
              onChange={(e) => updateDay({ minutes: Math.max(0, parseInt(e.target.value) || 0) })}
              placeholder="0"
              min="0"
              max="1440"
              style={{
                width: 68,
                fontSize: 30,
                fontWeight: 600,
                color: '#111',
                textAlign: 'center',
                background: 'transparent',
                border: 'none',
                borderBottom: '2px solid #E6E6E2',
                padding: '4px 0',
                outline: 'none',
                fontVariantNumeric: 'tabular-nums',
                transition: 'border-color 150ms',
              }}
              onFocus={(e) => { e.currentTarget.style.borderColor = '#333'; }}
              onBlur={(e)  => { e.currentTarget.style.borderColor = '#E6E6E2'; }}
            />
            <span style={{ fontSize: 13, color: '#ADADAA' }}>分</span>
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {TIME_PRESETS.map((t) => (
              <button
                key={t}
                onClick={() => updateDay({ minutes: t })}
                style={{
                  padding: '5px 12px',
                  borderRadius: 100,
                  fontSize: 12,
                  fontWeight: 500,
                  border: 'none',
                  cursor: 'pointer',
                  color:      day.minutes === t ? '#FFF' : '#777',
                  background: day.minutes === t ? '#222' : '#F0F0EE',
                  transition: 'all 120ms',
                }}
              >
                {t < 60 ? `${t}分` : `${t / 60}時間`}
              </button>
            ))}
          </div>

        </div>
      </div>

    </div>
  );
}
