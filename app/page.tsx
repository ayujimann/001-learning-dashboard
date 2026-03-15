'use client';

import { useState, useEffect, useMemo } from 'react';
import { WeekRecord } from '@/app/lib/types';
import { loadData, saveData } from '@/app/lib/data';
import CalendarComponent from '@/app/components/Calendar';
import RecordForm  from '@/app/components/RecordForm';
import PlanTab     from '@/app/components/PlanTab';
import LearningTab from '@/app/components/LearningTab';
import { PenLine, LayoutList, BookOpen } from 'lucide-react';

type Tab = 'record' | 'plan' | 'learning';

const START_MS   = new Date('2026-03-15T00:00:00').getTime();
const TOTAL_DAYS = 78;

export default function Home() {
  const [weeks,        setWeeks]        = useState<WeekRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [activeTab,    setActiveTab]    = useState<Tab>('record');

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

  const stats = useMemo(() => {
    const totalMinutes = weeks.reduce((a, w) => a + w.days.reduce((b, d) => b + d.minutes, 0), 0);
    const studiedDays  = weeks.reduce((a, w) => a + w.days.filter((d) => d.minutes > 0).length, 0);
    const elapsed      = Math.max(0, Math.min(TOTAL_DAYS, Math.floor((Date.now() - START_MS) / 86_400_000) + 1));
    return { totalMinutes, studiedDays, elapsed };
  }, [weeks]);

  const progressPct = (stats.elapsed / TOTAL_DAYS) * 100;

  const nav: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'record',   label: '記録',    icon: <PenLine     size={13} /> },
    { key: 'plan',     label: '計画',    icon: <LayoutList  size={13} /> },
    { key: 'learning', label: '振り返り', icon: <BookOpen    size={13} /> },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: '#F5F5F2' }}>

      {/* ── Sidebar ── */}
      <aside style={{
        width: 300,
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

        {/* Brand */}
        <div style={{ padding: '32px 22px 20px' }}>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#111', letterSpacing: '-0.02em', lineHeight: 1.25 }}>
            学習管理
          </p>
          <p style={{ fontSize: 11, color: '#B8B8B2', marginTop: 4 }}>
            3/15 – 5/31 · {TOTAL_DAYS}日間
          </p>
        </div>

        {/* Calendar */}
        <div style={{ padding: '0 16px 12px' }}>
          <CalendarComponent
            weeks={weeks}
            selectedDate={selectedDate}
            onDateClick={(date) => {
              setSelectedDate(date);
              setActiveTab('record');
            }}
          />
        </div>

        {/* Navigation */}
        <nav style={{ padding: '4px 10px 8px' }}>
          {nav.map(({ key, label, icon }) => (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 7,
                width: '100%',
                padding: '7px 10px',
                marginBottom: 2,
                borderRadius: 6,
                fontSize: 13,
                fontWeight: activeTab === key ? 500 : 400,
                color: activeTab === key ? '#111' : '#ABABAB',
                background: activeTab === key ? 'rgba(0,0,0,0.055)' : 'transparent',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                transition: 'color 120ms, background 120ms',
              }}
              onMouseEnter={(e) => {
                if (activeTab !== key) {
                  e.currentTarget.style.color = '#444';
                  e.currentTarget.style.background = 'rgba(0,0,0,0.025)';
                }
              }}
              onMouseLeave={(e) => {
                if (activeTab !== key) {
                  e.currentTarget.style.color = '#ABABAB';
                  e.currentTarget.style.background = 'transparent';
                }
              }}
            >
              <span style={{ opacity: 0.5, display: 'flex' }}>{icon}</span>
              {label}
            </button>
          ))}
        </nav>

        {/* Stats */}
        <div style={{ padding: '16px 22px 28px', marginTop: 'auto', borderTop: '1px solid #E6E6E2' }}>
          <SidebarStat label="学習時間" value={`${Math.floor(stats.totalMinutes / 60)}h ${stats.totalMinutes % 60}m`} />
          <SidebarStat label="学習日数" value={`${stats.studiedDays} 日`} />
          <SidebarStat label="経過"     value={`${stats.elapsed} / ${TOTAL_DAYS} 日`} />

          <div style={{ height: 2, background: '#E6E6E2', borderRadius: 1, marginTop: 14, overflow: 'hidden' }}>
            <div style={{
              height: '100%',
              width: `${progressPct.toFixed(2)}%`,
              background: '#2A2A2A',
              borderRadius: 1,
              transition: 'width 700ms ease',
            }} />
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main style={{ flex: 1, overflowX: 'hidden' }}>
        <div style={{ maxWidth: 640, margin: '0 auto', padding: '36px 32px 72px' }}>
          <div style={{
            background: '#FFF',
            borderRadius: 10,
            border: '1px solid #E6E6E2',
            padding: activeTab === 'plan' ? '32px 32px 8px' : '32px 32px',
          }}>
            {activeTab === 'record' && (
              <RecordForm
                selectedDate={selectedDate}
                weeks={weeks}
                onUpdate={setWeeks}
              />
            )}
            {activeTab === 'plan' && (
              <PlanTab
                weeks={weeks}
                onUpdate={setWeeks}
              />
            )}
            {activeTab === 'learning' && (
              <LearningTab weeks={weeks} />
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
