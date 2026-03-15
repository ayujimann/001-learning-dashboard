export type WeekTheme = 'Knowledge' | 'Vibe Coding';

export interface DayRecord {
  date: string; // YYYY-MM-DD形式
  memo: string;
  minutes: number;
}

export interface WeekRecord {
  weekStart: string; // 週の開始日（月曜日）YYYY-MM-DD形式
  theme: WeekTheme | '';
  achievementMemo: string;
  days: DayRecord[];
}

export interface LearningSummary {
  category: string;
  items: string[];
  totalMinutes: number;
}
