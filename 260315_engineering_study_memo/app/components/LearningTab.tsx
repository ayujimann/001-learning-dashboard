'use client';

import { useState, useMemo } from 'react';
import { WeekRecord } from '@/app/lib/types';
import { generateLearningSummary } from '@/app/lib/utils';
import { RefreshCw, BookOpen, Clock } from 'lucide-react';

interface LearningTabProps {
  weeks: WeekRecord[];
  onRefresh: () => void;
}

export default function LearningTab({ weeks, onRefresh }: LearningTabProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);

  const summary = useMemo(() => {
    return generateLearningSummary(weeks);
  }, [weeks]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    // アニメーション効果のために少し遅延
    setTimeout(() => {
      onRefresh();
      setIsRefreshing(false);
    }, 500);
  };

  // 総学習時間を計算
  const totalMinutes = weeks.reduce((total, week) => {
    return total + week.days.reduce((weekTotal, day) => weekTotal + day.minutes, 0);
  }, 0);

  const totalHours = Math.floor(totalMinutes / 60);
  const remainingMinutes = totalMinutes % 60;

  return (
    <div className="space-y-8">
      {/* ヘッダーとリフレッシュボタン */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">学習の振り返り</h2>
          <p className="text-sm text-gray-500 mt-1">
            これまでの学習記録をAIが要約して表示します
          </p>
        </div>
        <button
          onClick={handleRefresh}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span className="text-sm font-medium text-gray-700">リフレッシュ</span>
        </button>
      </div>

      {/* 総学習時間 */}
      <div className="bg-gradient-to-br from-learning-blue-50 to-learning-green-50 rounded-lg p-6 border border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm">
            <Clock className="w-6 h-6 text-learning-blue-500" />
          </div>
          <div>
            <p className="text-sm text-gray-600">総学習時間</p>
            <p className="text-2xl font-bold text-gray-900">
              {totalHours}時間 {remainingMinutes}分
            </p>
          </div>
        </div>
      </div>

      {/* カテゴリ別要約 */}
      {summary.length > 0 ? (
        <div className="space-y-6">
          {summary.map((category, idx) => (
            <div
              key={idx}
              className="bg-white rounded-lg p-6 shadow-sm border border-gray-100"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-learning-blue-100 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-5 h-5 text-learning-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{category.category}</h3>
                  <p className="text-sm text-gray-500">
                    {Math.floor(category.totalMinutes / 60)}時間 {category.totalMinutes % 60}分
                  </p>
                </div>
              </div>

              {category.items.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">関連キーワード</p>
                  <div className="flex flex-wrap gap-2">
                    {category.items.map((item, itemIdx) => (
                      <span
                        key={itemIdx}
                        className="px-3 py-1 bg-learning-blue-50 text-learning-blue-700 rounded-full text-sm"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-lg p-12 text-center border border-gray-100">
          <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500">まだ学習記録がありません</p>
          <p className="text-sm text-gray-400 mt-2">
            記録タブで学習内容を記録すると、ここに要約が表示されます
          </p>
        </div>
      )}

      {/* 週次テーマの一覧 */}
      <div className="bg-white rounded-lg p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">週次テーマ一覧</h3>
        <div className="space-y-4">
          {weeks
            .filter(week => week.theme)
            .map((week, idx) => (
              <div key={idx} className="border-l-4 border-learning-blue-400 pl-4 py-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-learning-blue-600">
                    {week.theme}
                  </span>
                  <span className="text-xs text-gray-500">
                    {new Date(week.weekStart).toLocaleDateString('ja-JP', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                {week.achievementMemo && (
                  <p className="text-sm text-gray-600 mt-1">{week.achievementMemo}</p>
                )}
              </div>
            ))}
          {weeks.filter(week => week.theme).length === 0 && (
            <p className="text-sm text-gray-500">まだテーマが設定されていません</p>
          )}
        </div>
      </div>
    </div>
  );
}
