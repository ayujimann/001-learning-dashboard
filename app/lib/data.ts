import { WeekRecord } from './types';
import { getAllWeeks } from './utils';

// ローカルストレージのキー
const STORAGE_KEY = 'learning-dashboard-data';

// データをローカルストレージから読み込む
export function loadData(): WeekRecord[] {
  if (typeof window === 'undefined') {
    return getAllWeeks();
  }
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      // データ構造を検証し、不足している週を追加
      const allWeeks = getAllWeeks();
      const storedWeeksMap = new Map((parsed as WeekRecord[]).map((w: WeekRecord) => [w.weekStart, w]));

      return allWeeks.map(week => {
        const stored = storedWeeksMap.get(week.weekStart);
        if (stored) {
          // 保存されたデータとマージ（日付のマッピングを確認）
          const daysMap = new Map(stored.days.map((d) => [d.date, d]));
          return {
            ...week,
            themes: Array.isArray((stored as any).themes) ? (stored as any).themes : (stored as any).theme ? [(stored as any).theme] : week.themes,
            todoMemo: stored.todoMemo || week.todoMemo || '',
            achievementMemo: stored.achievementMemo || week.achievementMemo,
            days: week.days.map(day => daysMap.get(day.date) || day),
          };
        }
        return week;
      });
    }
  } catch (error) {
    console.error('Failed to load data:', error);
  }
  
  return getAllWeeks();
}

// データをローカルストレージに保存
export function saveData(weeks: WeekRecord[]): void {
  if (typeof window === 'undefined') {
    return;
  }
  
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(weeks));
  } catch (error) {
    console.error('Failed to save data:', error);
  }
}
