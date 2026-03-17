'use client';

import { useState } from 'react';
import { DayRecord, WeekRecord } from '@/app/lib/types';
import { parseDate, findWeekForDate } from '@/app/lib/utils';
import { Calendar, Plus, X } from 'lucide-react';

interface RecordFormProps {
  selectedDate: string | null;
  weeks: WeekRecord[];
  onUpdate: (weeks: WeekRecord[]) => void;
  onSave?: () => void;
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

export default function RecordForm({ selectedDate, weeks, onUpdate, onSave }: RecordFormProps) {
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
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

  const handleSaveClick = () => {
    setIsSaving(true);
    if (onSave) {
      onSave();
    }
    setTimeout(() => {
      setIsSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }, 300);
  };

  const formatDateDisplay = (dateStr: string) => {
    const date = parseDate(dateStr);
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const dayOfWeek = DOW_JA[date.getDay()];
    return `${year}年${month}月${day}日（${dayOfWeek}）`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32, position: 'relative' }}>
      {/* Save button */}
      <div style={{ position: 'absolute', top: 0, right: 0 }}>
        <button
          onClick={handleSaveClick}
          disabled={isSaving}
          style={{
            padding: '8px 16px',
            borderRadius: 8,
            fontSize: 14,
            fontWeight: 500,
            border: 'none',
            cursor: isSaving ? 'not-allowed' : 'pointer',
            color: '#FFF',
            background: isSaving ? '#999' : saved ? '#4CAF50' : '#0070f3',
            transition: 'all 150ms',
            opacity: isSaving ? 0.7 : 1,
          }}
        >
          {isSaving ? '保存中...' : saved ? '保存しました' : '保存'}
        </button>
      </div>

      {/* Date display */}
      <div>
        <p style={{ fontSize: 18, fontWeight: 600, color: '#111', letterSpacing: '-0.02em', lineHeight: 1.5 }}>
          {formatDateDisplay(selectedDate)}
        </p>
      </div>

      {/* Study time */}
      <div>
        <label style={lbl}>学習時間</label>
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 5 }}>
            <span style={{ fontSize: 32, fontWeight: 600, color: '#111', fontVariantNumeric: 'tabular-nums' }}>
              {day.minutes || 0}
            </span>
            <span style={{ fontSize: 14, color: '#666', marginLeft: 4 }}>分</span>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {TIME_PRESETS.map((t) => (
              <button
                key={t}
                onClick={() => updateDay({ minutes: Math.min(1440, (day.minutes || 0) + t) })}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 14px',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 500,
                  border: 'none',
                  cursor: 'pointer',
                  color: '#111',
                  background: '#F5F5F2',
                  transition: 'all 150ms',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#EBEBEA';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#F5F5F2';
                }}
              >
                <Plus size={16} />
                <span>{t < 60 ? `${t}分` : `${t / 60}時間`}</span>
              </button>
            ))}
            {(day.minutes || 0) > 0 && (
              <button
                onClick={() => updateDay({ minutes: 0 })}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: '6px 14px',
                  borderRadius: 8,
                  fontSize: 13,
                  fontWeight: 500,
                  border: 'none',
                  cursor: 'pointer',
                  color: '#666',
                  background: '#F5F5F2',
                  transition: 'all 150ms',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = '#EBEBEA';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = '#F5F5F2';
                }}
              >
                <X size={14} />
                <span>クリア</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Plan */}
      <div>
        <label style={lbl}>今日の予定</label>
        <textarea
          value={day.plan || ''}
          onChange={(e) => updateDay({ plan: e.target.value })}
          placeholder="今日やる予定の学習内容を書く…"
          rows={1}
          style={{
            width: '100%',
            padding: '6px 0',
            fontSize: 15,
            lineHeight: 1.5,
            color: '#111',
            background: 'transparent',
            resize: 'none',
            border: 'none',
            outline: 'none',
            fontFamily: 'inherit',
          }}
        />
      </div>

      {/* Memo */}
      <div>
        <label style={lbl}>今日の学習メモ</label>
        <textarea
          value={day.memo}
          onChange={(e) => updateDay({ memo: e.target.value })}
          placeholder="学んだこと、気づき、取り組んだことを書く…"
          rows={16}
          style={{
            width: '100%',
            padding: '12px 0',
            fontSize: 15,
            lineHeight: 1.5,
            color: '#111',
            background: 'transparent',
            resize: 'none',
            border: 'none',
            outline: 'none',
            fontFamily: 'inherit',
          }}
        />
      </div>
    </div>
  );
}
