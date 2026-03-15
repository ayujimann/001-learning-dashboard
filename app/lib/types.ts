export type WeekTheme = 'Knowledge' | 'Vibe Coding';

export interface DayRecord {
  date: string; // YYYY-MM-DD形式
  memo: string;
  minutes: number;
}

export interface WeekRecord {
  weekStart: string; // 週の開始日（月曜日）YYYY-MM-DD形式
  themes: WeekTheme[]; // 複数のテーマを配列で保持
  todoMemo: string; // 今週やることのメモ
  achievementMemo: string; // 週の振り返り・達成メモ
  days: DayRecord[];
}

export interface LearningSummary {
  category: string;
  items: string[];
  totalMinutes: number;
}
