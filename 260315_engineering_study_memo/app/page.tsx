'use client';

import { useState, useEffect } from 'react';
import { WeekRecord } from '@/app/lib/types';
import { loadData, saveData } from '@/app/lib/data';
import Calendar from '@/app/components/Calendar';
import RecordForm from '@/app/components/RecordForm';
import LearningTab from '@/app/components/LearningTab';
import { BookOpen, Edit3 } from 'lucide-react';

type Tab = 'record' | 'learning';

export default function Home() {
  const [weeks, setWeeks] = useState<WeekRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('record');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const data = loadData();
    setWeeks(data);
    // 今日の日付を初期選択（期間内の場合）
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    if (data.some(w => w.days.some(d => d.date === todayStr))) {
      setSelectedDate(todayStr);
    } else if (data.length > 0 && data[0].days.length > 0) {
      setSelectedDate(data[0].days[0].date);
    }
  }, []);

  useEffect(() => {
    if (weeks.length > 0) {
      saveData(weeks);
    }
  }, [weeks]);

  const handleUpdate = (newWeeks: WeekRecord[]) => {
    setWeeks(newWeeks);
  };

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <h1 className="text-3xl font-bold text-gray-900">学習管理ダッシュボード</h1>
          <p className="text-sm text-gray-500 mt-2">
            2026年3月15日 〜 2026年5月31日
          </p>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* カレンダー */}
        <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100 mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">学習カレンダー</h2>
          <Calendar
            weeks={weeks}
            selectedDate={selectedDate}
            onDateClick={setSelectedDate}
          />
        </div>

        {/* タブ */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-100">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              <button
                onClick={() => setActiveTab('record')}
                className={`
                  flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors
                  ${
                    activeTab === 'record'
                      ? 'border-learning-blue-500 text-learning-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <Edit3 className="w-4 h-4" />
                記録
              </button>
              <button
                onClick={() => setActiveTab('learning')}
                className={`
                  flex items-center gap-2 px-6 py-4 text-sm font-medium border-b-2 transition-colors
                  ${
                    activeTab === 'learning'
                      ? 'border-learning-blue-500 text-learning-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <BookOpen className="w-4 h-4" />
                学び
              </button>
            </nav>
          </div>

          <div className="p-8">
            {activeTab === 'record' ? (
              <RecordForm
                selectedDate={selectedDate}
                weeks={weeks}
                onUpdate={handleUpdate}
              />
            ) : (
              <LearningTab
                weeks={weeks}
                onRefresh={handleRefresh}
                key={refreshKey}
              />
            )}
          </div>
        </div>
      </main>

      {/* フッター */}
      <footer className="max-w-7xl mx-auto px-6 py-6 mt-12">
        <p className="text-center text-sm text-gray-500">
          © 2026 学習管理ダッシュボード
        </p>
      </footer>
    </div>
  );
}
