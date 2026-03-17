'use client';

import { WeekRecord } from '@/app/lib/types';

interface WishTabProps {
  weeks: WeekRecord[];
  onUpdate: (weeks: WeekRecord[]) => void;
}

export default function WishTab({ weeks, onUpdate }: WishTabProps) {
  if (weeks.length === 0) return null;

  const firstWeek = weeks[0];
  const value = firstWeek.futureMemo ?? '';

  const handleChange = (next: string) => {
    const targetStart = firstWeek.weekStart;
    onUpdate(
      weeks.map((w) =>
        w.weekStart === targetStart
          ? { ...w, futureMemo: next }
          : w,
      ),
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div>
        <p style={{ fontSize: 18, fontWeight: 600, color: '#111', letterSpacing: '-0.02em', lineHeight: 1.5 }}>
          フリーメモ（やりたいこと・気づき なんでも）
        </p>
        <p style={{ fontSize: 12, color: '#A0A09A', marginTop: 4, lineHeight: 1.5 }}>
          やりたいこと・あとでやりたいこと・学びのメモ・日記っぽい一言など、形式を気にせず自由に書いてOKなスペースです。
        </p>
      </div>

      <textarea
        value={value}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="例）やりたいこと・気づき・メモ：\n- Next.jsでポートフォリオサイトを作る\n- 〇〇本のこの章を読み返したい\n- 集中できたときのコンディションメモ など"
        rows={16}
        style={{
          width: '100%',
          padding: '12px 0',
          fontSize: 15,
          lineHeight: 1.6,
          color: '#111',
          background: 'transparent',
          resize: 'none',
          border: 'none',
          outline: 'none',
          fontFamily: 'inherit',
        }}
      />
    </div>
  );
}

