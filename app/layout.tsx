import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '学習管理ダッシュボード',
  description: '2026年3月15日〜5月31日の学習記録を管理するダッシュボード',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="bg-gray-50">{children}</body>
    </html>
  );
}
