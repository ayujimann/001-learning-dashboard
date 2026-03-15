'use client';

import { DayRecord, WeekRecord, WeekTheme } from '@/app/lib/types';
import { formatDate, parseDate, findWeekForDate } from '@/app/lib/utils';
import { Calendar } from 'lucide-react';

interface RecordFormProps {
  selectedDate: string | null;
  weeks: WeekRecord[];
  onUpdate: (weeks: WeekRecord[]) => void;
}

export default function RecordForm({ selectedDate, weeks, onUpdate }: RecordFormProps) {
  if (!selectedDate) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-400">
        <div className="text-center">
          <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p className="text-sm">カレンダーから日付を選択してください</p>
        </div>
      </div>
    );
  }

  const selectedDateObj = parseDate(selectedDate);
  const week = findWeekForDate(selectedDate, weeks);
  const day = week?.days.find(d => d.date === selectedDate);

  if (!day || !week) {
    return null;
  }

  const handleDayUpdate = (updates: Partial<DayRecord>) => {
    const newWeeks = weeks.map(w => {
      if (w.weekStart === week.weekStart) {
        return {
          ...w,
          days: w.days.map(d => (d.date === selectedDate ? { ...d, ...updates } : d)),
        };
      }
      return w;
    });
    onUpdate(newWeeks);
  };

  const handleWeekUpdate = (updates: Partial<WeekRecord>) => {
    const newWeeks = weeks.map(w =>
      w.weekStart === week.weekStart ? { ...w, ...updates } : w
    );
    onUpdate(newWeeks);
  };

  return (
    <div className="space-y-8">
      {/* 日次記録 */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {selectedDateObj.getMonth() + 1}月{selectedDateObj.getDate()}日の記録
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              やった内容のメモ
            </label>
            <textarea
              value={day.memo}
              onChange={(e) => handleDayUpdate({ memo: e.target.value })}
              placeholder="今日学んだこと、取り組んだ内容を記録してください..."
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-learning-blue-400 focus:border-transparent resize-none"
              rows={4}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              学習時間（分）
            </label>
            <input
              type="number"
              value={day.minutes || ''}
              onChange={(e) => handleDayUpdate({ minutes: parseInt(e.target.value) || 0 })}
              placeholder="0"
              min="0"
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-learning-blue-400 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* 週次テーマ設定 */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          今週のテーマ設定
        </h3>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              今週のテーマ
            </label>
            <div className="flex gap-4">
              <label className="flex items-center">
                <input
                  type="radio"
                  name="theme"
                  value="Knowledge"
                  checked={week.theme === 'Knowledge'}
                  onChange={(e) => handleWeekUpdate({ theme: e.target.value as WeekTheme })}
                  className="mr-2 w-4 h-4 text-learning-blue-500 focus:ring-learning-blue-400"
                />
                <span className="text-sm text-gray-700">Knowledge</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="theme"
                  value="Vibe Coding"
                  checked={week.theme === 'Vibe Coding'}
                  onChange={(e) => handleWeekUpdate({ theme: e.target.value as WeekTheme })}
                  className="mr-2 w-4 h-4 text-learning-blue-500 focus:ring-learning-blue-400"
                />
                <span className="text-sm text-gray-700">Vibe Coding</span>
              </label>
              <label className="flex items-center">
                <input
                  type="radio"
                  name="theme"
                  value=""
                  checked={week.theme === ''}
                  onChange={() => handleWeekUpdate({ theme: '' })}
                  className="mr-2 w-4 h-4 text-learning-blue-500 focus:ring-learning-blue-400"
                />
                <span className="text-sm text-gray-700">未設定</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              達成メモ
            </label>
            <textarea
              value={week.achievementMemo}
              onChange={(e) => handleWeekUpdate({ achievementMemo: e.target.value })}
              placeholder="今週の達成感や振り返りを記録してください..."
              className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-learning-blue-400 focus:border-transparent resize-none"
              rows={3}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
