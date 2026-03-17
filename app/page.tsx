'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { WeekRecord } from '@/app/lib/types';
import { loadData, saveData } from '@/app/lib/data';
import CalendarComponent from '@/app/components/Calendar';
import RecordForm  from '@/app/components/RecordForm';
import PlanTab     from '@/app/components/PlanTab';
import LearningTab from '@/app/components/LearningTab';
import WishTab     from '@/app/components/WishTab';
import { PenLine, LayoutList, BookOpen } from 'lucide-react';

type Tab = 'plan' | 'learning' | 'wish';

const START_MS   = new Date('2026-03-15T00:00:00').getTime();
const TOTAL_DAYS = 78;

export default function Home() {
  const [weeks,        setWeeks]        = useState<WeekRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [activeTab,    setActiveTab]    = useState<Tab>('plan');

  useEffect(() => {
    const data = loadData();
    setWeeks(data);
    const today = getTodayLocal();
    if (data.some((w) => w.days.some((d) => d.date === today))) {
      setSelectedDate(today);
    } else if (data.length > 0 && data[0].days.length > 0) {
      setSelectedDate(data[0].days[0].date);
    }
  }, []);

  useEffect(() => {
    if (weeks.length > 0) saveData(weeks);
  }, [weeks]);

  // 明示的な保存関数
  const handleSave = useCallback(() => {
    if (weeks.length > 0) {
      saveData(weeks);
    }
  }, [weeks]);

  const stats = useMemo(() => {
    const totalMinutes = weeks.reduce((a, w) => a + w.days.reduce((b, d) => b + d.minutes, 0), 0);
    const studiedDays  = weeks.reduce((a, w) => a + w.days.filter((d) => d.minutes > 0).length, 0);
    const elapsed      = Math.max(0, Math.min(TOTAL_DAYS, Math.floor((Date.now() - START_MS) / 86_400_000) + 1));
    return { totalMinutes, studiedDays, elapsed };
  }, [weeks]);

  const progressPct = (stats.elapsed / TOTAL_DAYS) * 100;

  // Googleスプレッドシートへのバックアップ
  const handleBackup = useCallback(async () => {
    try {
      if (weeks.length === 0) return;
      const res = await fetch('/api/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ weeks }),
      });
      if (!res.ok) {
        console.error('Backup failed', await res.text());
        alert('バックアップに失敗しました');
        return;
      }
      alert('Googleスプレッドシートにバックアップしました');
    } catch (e) {
      console.error(e);
      alert('バックアップ中にエラーが発生しました');
    }
  }, [weeks]);

  const nav: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'plan',     label: '計画',          icon: <LayoutList size={16} /> },
    { key: 'learning', label: '振り返り',      icon: <BookOpen   size={16} /> },
    { key: 'wish',     label: 'やりたいこと', icon: <PenLine    size={16} /> },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#F5F5F2' }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: 220,
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        position: 'sticky',
        top: 0,
        background: '#FAFAF8',
        borderRight: '1px solid #E6E6E2',
        overflowY: 'auto',
      }}>

        {/* Brand + backup */}
        <div style={{ padding: '32px 22px 20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <div>
              <p style={{ fontSize: 15, fontWeight: 600, color: '#111', letterSpacing: '-0.02em', lineHeight: 1.25 }}>
                学習管理
              </p>
              <p style={{ fontSize: 11, color: '#B8B8B2', marginTop: 4 }}>
                3/15 – 5/31 · {TOTAL_DAYS}日間
              </p>
            </div>
            <button
              onClick={handleBackup}
              style={{
                padding: '6px 10px',
                borderRadius: 6,
                border: '1px solid #E1E1DD',
                background: '#FFFFFF',
                fontSize: 11,
                color: '#555',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
              }}
            >
              バックアップ
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav style={{ padding: '8px 12px' }}>
          {nav.map(({ key, label, icon }) => (
            <button
              key={key}
              onClick={() => {
                setActiveTab(key);
                setSelectedDate(null); // タブ切り替え時に日付選択をクリア
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                width: '100%',
                padding: '10px 12px',
                marginBottom: 4,
                borderRadius: 8,
                fontSize: 14,
                fontWeight: activeTab === key && !selectedDate ? 500 : 400,
                color: activeTab === key && !selectedDate ? '#111' : '#666',
                background: activeTab === key && !selectedDate ? 'rgba(0,0,0,0.06)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'all 150ms',
                lineHeight: 1.5,
              }}
              onMouseEnter={(e) => {
                if (activeTab !== key || selectedDate) {
                  e.currentTarget.style.color = '#333';
                  e.currentTarget.style.background = 'rgba(0,0,0,0.03)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== key || selectedDate) {
                  e.currentTarget.style.color = '#666';
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <span style={{ opacity: activeTab === key && !selectedDate ? 1 : 0.6, display: 'flex' }}>{icon}</span>
              {label}
            </button>
          ))}
        </nav>

        {/* Calendar */}
        <div style={{ padding: '20px 22px 24px' }}>
          <div style={{ marginBottom: 10 }}>
            <p style={{ fontSize: 10, color: '#C0C0BC', marginBottom: 1 }}>
              記録
            </p>
          </div>
          <CalendarComponent
            weeks={weeks}
            selectedDate={selectedDate}
            onDateClick={(date) => {
              setSelectedDate(date);
              // selectedDateが設定されると自動的にRecordFormが表示される
            }}
          />

          {/* Sidebar study time (under calendar) */}
          <div style={{ marginTop: 18 }}>
            <SidebarStat label="学習時間" value={`${Math.floor(stats.totalMinutes / 60)}h ${stats.totalMinutes % 60}m`} />
          </div>
        </div>

        {/* Stats (removed bottom panel) */}
      </aside>

      {/* ── Main ── */}
      <main style={{ flex: 1, overflowX: 'hidden' }}>
        <div style={{ maxWidth: 760, margin: '0 auto', padding: '36px 32px 72px' }}>
          <div style={{
            background: '#FFF',
            borderRadius: 10,
            border: '1px solid #E6E6E2',
            padding: activeTab === 'plan' ? '32px 32px 8px' : '32px 32px',
          }}>
            {selectedDate ? (
              <RecordForm
                selectedDate={selectedDate}
                weeks={weeks}
                onUpdate={setWeeks}
                onSave={handleSave}
              />
            ) : (
              <>
                {activeTab === 'plan' && (
                  <PlanTab
                    weeks={weeks}
                    onUpdate={setWeeks}
                  />
                )}
                {activeTab === 'learning' && (
                  <LearningTab weeks={weeks} />
                )}
                {activeTab === 'wish' && (
                  <WishTab
                    weeks={weeks}
                    onUpdate={setWeeks}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function SidebarStat({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: 10 }}>
      <p style={{ fontSize: 10, color: '#C0C0BC', marginBottom: 1 }}>{label}</p>
      <p style={{ fontSize: 14, fontWeight: 500, color: '#1A1A1A', fontVariantNumeric: 'tabular-nums' }}>
        {value}
      </p>
    </div>
  );
}

function getTodayLocal(): string {
  const n = new Date();
  return `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
}
