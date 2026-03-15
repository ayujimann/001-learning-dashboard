import { DayRecord, WeekRecord, LearningSummary } from './types';

// 期間の開始日と終了日
export const START_DATE = new Date('2026-03-15');
export const END_DATE = new Date('2026-05-31');

// 日付をYYYY-MM-DD形式の文字列に変換
export function formatDate(date: Date): string {
  return date.toISOString().split('T')[0];
}

// 文字列をDateオブジェクトに変換
export function parseDate(dateString: string): Date {
  return new Date(dateString + 'T00:00:00');
}

// 期間内のすべての日付を取得（月曜始まりの週ごとにグループ化）
export function getAllWeeks(): WeekRecord[] {
  const weeks: WeekRecord[] = [];
  const currentDate = new Date(START_DATE);
  
  // 最初の月曜日を見つける
  while (currentDate.getDay() !== 1) {
    currentDate.setDate(currentDate.getDate() - 1);
  }
  
  const weekStart = new Date(currentDate);
  
  while (weekStart <= END_DATE) {
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    
    // 期間内の日のみを含める
    const days: DayRecord[] = [];
    const dayIterator = new Date(weekStart);
    
    while (dayIterator <= weekEnd && dayIterator <= END_DATE) {
      if (dayIterator >= START_DATE) {
        days.push({
          date: formatDate(dayIterator),
          memo: '',
          minutes: 0,
        });
      }
      dayIterator.setDate(dayIterator.getDate() + 1);
    }
    
    if (days.length > 0) {
      weeks.push({
        weekStart: formatDate(weekStart),
        theme: '',
        achievementMemo: '',
        days,
      });
    }
    
    weekStart.setDate(weekStart.getDate() + 7);
  }
  
  return weeks;
}

// 指定された日付がどの週に属するかを見つける
export function findWeekForDate(date: string, weeks: WeekRecord[]): WeekRecord | undefined {
  const targetDate = parseDate(date);
  
  for (const week of weeks) {
    const weekStart = parseDate(week.weekStart);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    
    if (targetDate >= weekStart && targetDate <= weekEnd) {
      return week;
    }
  }
  
  return undefined;
}

// 学習時間に基づいて色の濃淡を決定（0-4のレベル）
export function getIntensityLevel(minutes: number): number {
  if (minutes === 0) return 0;
  if (minutes < 30) return 1;
  if (minutes < 60) return 2;
  if (minutes < 120) return 3;
  return 4;
}

// 学習記録を要約してカテゴリ別に分類（モック実装）
export function generateLearningSummary(weeks: WeekRecord[]): LearningSummary[] {
  const categoryMap: Map<string, { items: string[]; totalMinutes: number }> = new Map();
  
  weeks.forEach(week => {
    week.days.forEach(day => {
      if (day.memo && day.minutes > 0) {
        // 簡単なキーワード抽出（実際のAI実装ではより高度な処理）
        const keywords = extractKeywords(day.memo);
        const category = categorizeMemo(day.memo);
        
        if (!categoryMap.has(category)) {
          categoryMap.set(category, { items: [], totalMinutes: 0 });
        }
        
        const cat = categoryMap.get(category)!;
        keywords.forEach(keyword => {
          if (!cat.items.includes(keyword)) {
            cat.items.push(keyword);
          }
        });
        cat.totalMinutes += day.minutes;
      }
    });
  });
  
  return Array.from(categoryMap.entries()).map(([category, data]) => ({
    category,
    items: data.items,
    totalMinutes: data.totalMinutes,
  }));
}

// メモからキーワードを抽出（簡易版）
function extractKeywords(memo: string): string[] {
  const keywords: string[] = [];
  const techKeywords = ['React', 'Next.js', 'TypeScript', 'JavaScript', 'CSS', 'Tailwind', 'API', 'Node', 'Python', 'Git', 'デザイン', 'UI', 'UX', '思考', 'アルゴリズム', 'データベース'];
  
  techKeywords.forEach(keyword => {
    if (memo.includes(keyword)) {
      keywords.push(keyword);
    }
  });
  
  return keywords.length > 0 ? keywords : ['その他'];
}

// メモをカテゴリに分類（簡易版）
function categorizeMemo(memo: string): string {
  const lowerMemo = memo.toLowerCase();
  
  if (lowerMemo.includes('react') || lowerMemo.includes('next') || lowerMemo.includes('javascript') || lowerMemo.includes('typescript')) {
    return 'フロントエンド技術';
  }
  if (lowerMemo.includes('デザイン') || lowerMemo.includes('ui') || lowerMemo.includes('ux')) {
    return 'デザイン';
  }
  if (lowerMemo.includes('思考') || lowerMemo.includes('アルゴリズム') || lowerMemo.includes('データ構造')) {
    return '思考・アルゴリズム';
  }
  if (lowerMemo.includes('api') || lowerMemo.includes('サーバー') || lowerMemo.includes('バックエンド')) {
    return 'バックエンド技術';
  }
  
  return 'その他';
}
