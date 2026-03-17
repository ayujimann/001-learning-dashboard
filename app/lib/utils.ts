import { DayRecord, WeekRecord, LearningSummary } from './types';

// 期間の開始日と終了日（ローカル時間で作成）
export const START_DATE = new Date(2026, 2, 15, 0, 0, 0, 0); // 2026-03-15
export const END_DATE = new Date(2026, 4, 31, 0, 0, 0, 0); // 2026-05-31

// 日付をYYYY-MM-DD形式の文字列に変換（ローカル時間を使用）
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// 文字列をDateオブジェクトに変換（ローカル時間を使用）
export function parseDate(dateString: string): Date {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}

// 期間内のすべての日付を取得（日曜始まりの週ごとにグループ化）
export function getAllWeeks(): WeekRecord[] {
  const weeks: WeekRecord[] = [];
  
  const start = new Date(START_DATE.getFullYear(), START_DATE.getMonth(), START_DATE.getDate(), 0, 0, 0, 0);
  const end = new Date(END_DATE.getFullYear(), END_DATE.getMonth(), END_DATE.getDate(), 0, 0, 0, 0);
  
  const startNum = dateToNumber(start);
  const endNum = dateToNumber(end);
  
  // 最初の日曜日を見つける
  const weekStart = new Date(start);
  const dayOfWeek = weekStart.getDay(); // 0=Sunday
  if (dayOfWeek !== 0) {
    weekStart.setDate(weekStart.getDate() - dayOfWeek);
  }
  weekStart.setHours(0, 0, 0, 0);
  
  while (dateToNumber(weekStart) <= endNum) {
    const days: DayRecord[] = [];
    
    for (let i = 0; i < 7; i++) {
      const currentDate = new Date(weekStart);
      currentDate.setDate(weekStart.getDate() + i);
      currentDate.setHours(0, 0, 0, 0);
      
      const currentNum = dateToNumber(currentDate);
      
      if (currentNum >= startNum && currentNum <= endNum) {
        days.push({
          date: formatDate(currentDate),
          plan: '',
          memo: '',
          minutes: 0,
        });
      }
    }
    
    if (days.length > 0) {
      weeks.push({
        weekStart: formatDate(weekStart),
        themes: [],
        todoMemo: '',
        achievementMemo: '',
        futureMemo: '',
        days,
      });
    }
    
    weekStart.setDate(weekStart.getDate() + 7);
  }
  
  return weeks;
}

// 日付を数値に変換（比較用）
function dateToNumber(date: Date): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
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
  if (minutes < 60) return 1; // 30-59分もレベル1（薄め）
  if (minutes < 120) return 2; // 60-119分はレベル2（中程度）
  if (minutes < 180) return 3; // 120-179分はレベル3（濃め）
  return 4; // 180分以上はレベル4（最も濃い）
}

// 週の学習記録から要約を生成（AI風の簡易実装）
export function generateWeekSummary(week: WeekRecord): string {
  const totalMinutes = week.days.reduce((acc, day) => acc + day.minutes, 0);
  const studiedDays = week.days.filter(day => day.minutes > 0).length;
  const memos = week.days
    .filter(day => day.memo && day.memo.trim().length > 0)
    .map(day => day.memo.trim())
    .slice(0, 5); // 最新5件まで

  if (totalMinutes === 0 && memos.length === 0) {
    return 'まだ学習記録がありません';
  }

  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  
  let summary = '';
  
  if (hours > 0) {
    summary += `${hours}時間${minutes > 0 ? `${minutes}分` : ''}の学習`;
  } else if (minutes > 0) {
    summary += `${minutes}分の学習`;
  }
  
  if (studiedDays > 0) {
    summary += `・${studiedDays}日間`;
  }

  // メモから主要なキーワードを抽出
  const keywords: string[] = [];
  const techKeywords = ['React', 'Next.js', 'TypeScript', 'JavaScript', 'CSS', 'Tailwind', 'API', 'Node', 'Python', 'Git', 'デザイン', 'UI', 'UX', '思考', 'アルゴリズム', 'データベース'];
  
  memos.forEach(memo => {
    techKeywords.forEach(keyword => {
      if (memo.includes(keyword) && !keywords.includes(keyword)) {
        keywords.push(keyword);
      }
    });
  });

  if (keywords.length > 0) {
    summary += `・${keywords.slice(0, 3).join('、')}${keywords.length > 3 ? 'など' : ''}`;
  } else if (memos.length > 0) {
    // キーワードが見つからない場合、メモの最初の部分を要約
    const firstMemo = memos[0];
    if (firstMemo.length > 30) {
      summary += `・${firstMemo.substring(0, 30)}...`;
    } else {
      summary += `・${firstMemo}`;
    }
  }

  return summary || '学習記録あり';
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

// 学習メモから学んだことを要約（カテゴリごとにグループ化）
export function generateLearnedSummary(weeks: WeekRecord[]): { category: string; items: string[] }[] {
  const categoryMap: Map<string, Set<string>> = new Map();
  
  weeks.forEach(week => {
    week.days.forEach(day => {
      if (day.memo && day.memo.trim().length > 0 && day.minutes > 0) {
        const trimmedMemo = day.memo.trim();
        // メモを行ごとに分割して、重要なポイントを抽出
        const lines = trimmedMemo.split('\n').filter(line => line.trim().length > 0);
        lines.forEach(line => {
          const trimmedLine = line.trim();
          // 箇条書きの記号を削除
          const cleanLine = trimmedLine.replace(/^[・\-\*]\s*/, '');
          
          if (cleanLine.length > 10) {
            // カテゴリを判定
            const category = categorizeLearnedItem(cleanLine);
            
            if (!categoryMap.has(category)) {
              categoryMap.set(category, new Set());
            }
            
            const items = categoryMap.get(category)!;
            // 重複を避ける
            if (!Array.from(items).some(item => item === cleanLine || item.includes(cleanLine) || cleanLine.includes(item))) {
              // 生のテキストをそのまま保存（AI要約はクライアント側で行う）
              items.add(cleanLine);
            }
          }
        });
      }
    });
  });
  
  // カテゴリごとに配列に変換（各カテゴリ最大10件まで）
  return Array.from(categoryMap.entries()).map(([category, items]) => ({
    category,
    items: Array.from(items).slice(0, 10)
  }));
}

// 学んだことをカテゴリに分類
function categorizeLearnedItem(text: string): string {
  const lowerText = text.toLowerCase();
  
  if (lowerText.includes('git') || lowerText.includes('github') || lowerText.includes('リポジトリ') || lowerText.includes('ブランチ') || lowerText.includes('コミット')) {
    return 'Git/GitHub';
  }
  if (lowerText.includes('環境') || lowerText.includes('セットアップ') || lowerText.includes('インストール') || lowerText.includes('デプロイ') || lowerText.includes('vercel')) {
    return '開発環境';
  }
  if (lowerText.includes('react') || lowerText.includes('next') || lowerText.includes('javascript') || lowerText.includes('typescript') || lowerText.includes('ui') || lowerText.includes('デザイン') || lowerText.includes('css') || lowerText.includes('tailwind')) {
    return 'フロントエンド';
  }
  if (lowerText.includes('api') || lowerText.includes('サーバー') || lowerText.includes('バックエンド') || lowerText.includes('データベース')) {
    return 'バックエンド/API';
  }
  if (lowerText.includes('思考') || lowerText.includes('アルゴリズム') || lowerText.includes('データ構造') || lowerText.includes('ロジック')) {
    return 'アルゴリズム/思考';
  }
  
  return 'その他';
}

// やりたいことを要約（計画タブの「今週やること」と学習メモから「今後やりたいこと」を取得）
export function generateTodoSummary(weeks: WeekRecord[]): { category: string; items: string[] }[] {
  const categoryMap: Map<string, Set<string>> = new Map();
  
  // 計画タブの「今週やること」から取得
  weeks.forEach(week => {
    if (week.todoMemo && week.todoMemo.trim().length > 0) {
      const trimmedMemo = week.todoMemo.trim();
      // メモを行ごとに分割して、重要なポイントを抽出
      const lines = trimmedMemo.split('\n').filter(line => line.trim().length > 0);
      lines.forEach(line => {
        const trimmedLine = line.trim();
        // 箇条書きの記号を削除
        const cleanLine = trimmedLine.replace(/^[・\-\*]\s*/, '');
        
        if (cleanLine.length > 10) {
          // カテゴリを判定
          const category = categorizeLearnedItem(cleanLine);
          
          if (!categoryMap.has(category)) {
            categoryMap.set(category, new Set());
          }
          
          const items = categoryMap.get(category)!;
          // 重複を避ける
          if (!Array.from(items).some(item => item === cleanLine || item.includes(cleanLine) || cleanLine.includes(item))) {
            // 長すぎる場合は要約
            const summary = cleanLine.length > 120 ? cleanLine.substring(0, 120) + '...' : cleanLine;
            items.add(summary);
          }
        }
      });
    }
  });
  
  // 学習メモから「今後やりたいこと」を抽出
  weeks.forEach(week => {
    week.days.forEach(day => {
      if (day.memo && day.memo.trim().length > 0 && day.minutes > 0) {
        const trimmedMemo = day.memo.trim();
        const lines = trimmedMemo.split('\n').filter(line => line.trim().length > 0);
        lines.forEach(line => {
          const trimmedLine = line.trim();
          const cleanLine = trimmedLine.replace(/^[・\-\*]\s*/, '');
          
          // 「今後やりたいこと」のキーワードをチェック
          if (isFutureTodo(cleanLine) && cleanLine.length > 10) {
            const category = categorizeLearnedItem(cleanLine);
            
            if (!categoryMap.has(category)) {
              categoryMap.set(category, new Set());
            }
            
            const items = categoryMap.get(category)!;
            // 重複を避ける
            if (!Array.from(items).some(item => item === cleanLine || item.includes(cleanLine) || cleanLine.includes(item))) {
              const summary = cleanLine.length > 120 ? cleanLine.substring(0, 120) + '...' : cleanLine;
              items.add(summary);
            }
          }
        });
      }
    });
  });
  
  // カテゴリごとに配列に変換（各カテゴリ最大10件まで）
  return Array.from(categoryMap.entries()).map(([category, items]) => ({
    category,
    items: Array.from(items).slice(0, 10)
  }));
}

// 「今後やりたいこと」かどうかを判定
function isFutureTodo(text: string): boolean {
  const lowerText = text.toLowerCase();
  const futureKeywords = [
    'やりたい', '今後', '次は', '次回', 'したい', 'する予定', '予定', 
    'やってみたい', '試したい', '学びたい', '勉強したい', '取り組みたい',
    'やる', 'やろう', 'やる予定', 'やるつもり', 'やるべき', 'やらなきゃ',
    '実装したい', '作ってみたい', '作ろう', '開発したい', '作る予定'
  ];
  
  return futureKeywords.some(keyword => lowerText.includes(keyword));
}
