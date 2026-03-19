import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'X投稿オプティマイザー | インプレッション最大化ツール',
  description: 'Xアルゴリズムに最適化された投稿文と画像プロンプトをAIが自動生成。冒頭3行でスクロールストップ、バズる構造でインプレッションを伸ばす。',
  keywords: 'Twitter, X, 投稿, インプレッション, AI, 最適化',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body className="min-h-screen bg-gray-950">
        {children}
      </body>
    </html>
  )
}
