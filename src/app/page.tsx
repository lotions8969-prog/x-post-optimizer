'use client'

import { useState } from 'react'
import InputForm from '@/components/InputForm'
import OutputPanel from '@/components/OutputPanel'
import { FormData, GeneratedOutput } from '@/types'

export default function Home() {
  const [loading, setLoading] = useState(false)
  const [output, setOutput] = useState<GeneratedOutput | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (data: FormData) => {
    setLoading(true)
    setError(null)
    setOutput(null)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'APIエラーが発生しました')
      setOutput(json)
    } catch (err) {
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Header */}
      <header className="border-b border-gray-800 bg-black/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center">
              <svg viewBox="0 0 24 24" className="w-5 h-5 fill-black">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.261 5.635 5.903-5.635zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </div>
            <div>
              <h1 className="font-bold text-white text-lg leading-none">X投稿オプティマイザー</h1>
              <p className="text-gray-500 text-xs mt-0.5">Xアルゴリズム最適化 × AI生成</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-block tag">Claude Sonnet 4.6</span>
            <span className="tag bg-green-900/40 text-green-300 border-green-800/50">v1.0</span>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-b from-blue-950/20 to-transparent border-b border-gray-900">
        <div className="max-w-6xl mx-auto px-4 py-10 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            バズる投稿を、<span className="text-blue-400">AIが設計する</span>
          </h2>
          <p className="text-gray-400 text-base sm:text-lg max-w-2xl mx-auto">
            情報を入力するだけで、Xアルゴリズムに最適化された投稿文と画像生成プロンプトを自動生成。
            冒頭3行でスクロールストップ、保存・引用されやすい構造で本質的なインプレッションを伸ばします。
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2 text-sm">
            {['冒頭3行でスクロールストップ', '結論先出し構造', 'ハッシュタグなし', '画像プロンプト3案', 'スレッド対応'].map(f => (
              <span key={f} className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full border border-gray-700 text-xs">{f}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Main */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className={`grid gap-8 ${output ? 'lg:grid-cols-2' : 'max-w-2xl mx-auto'}`}>
          {/* 入力フォーム */}
          <div>
            <div className="card">
              <h3 className="section-title">
                <svg className="w-5 h-5 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                </svg>
                投稿素材を入力
              </h3>
              <InputForm onSubmit={handleSubmit} loading={loading} />
            </div>
          </div>

          {/* 出力エリア */}
          {(loading || output || error) && (
            <div>
              {loading && (
                <div className="card space-y-4">
                  <div className="section-title text-blue-400">
                    <svg className="animate-spin w-5 h-5" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    AI最適化中...
                  </div>
                  <div className="space-y-3">
                    {[80, 60, 90, 50].map((w, i) => (
                      <div key={i} className={`h-4 shimmer rounded-full`} style={{ width: `${w}%` }} />
                    ))}
                  </div>
                  <p className="text-gray-500 text-sm text-center">Xアルゴリズムを分析し、最適な投稿文を生成しています...</p>
                </div>
              )}

              {error && (
                <div className="card border-red-900/50 bg-red-950/20">
                  <div className="flex items-start gap-3">
                    <svg className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    <div className="flex-1">
                      <p className="font-medium text-red-300">エラーが発生しました</p>
                      <p className="text-red-400/70 text-sm mt-1">{error}</p>
                      <button
                        onClick={() => setError(null)}
                        className="mt-3 text-xs text-red-400 underline hover:text-red-300"
                      >
                        閉じて再入力する
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {output && (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="section-title mb-0">
                      <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                      </svg>
                      生成完了
                    </h3>
                    <span className="tag bg-green-900/40 text-green-300 border-green-800/50 text-xs">最適化済み</span>
                  </div>
                  <OutputPanel output={output} />
                </div>
              )}
            </div>
          )}
        </div>

        {/* 使い方ガイド（初回） */}
        {!output && !loading && !error && (
          <div className="mt-12 max-w-2xl mx-auto">
            <h3 className="text-center text-gray-500 text-sm font-medium mb-6 uppercase tracking-wide">使い方</h3>
            <div className="grid grid-cols-3 gap-4">
              {[
                { step: '01', title: '素材を入力', desc: 'キーワード・ジャンル・伝えたい内容を入力する' },
                { step: '02', title: 'AIが最適化', desc: 'Xアルゴリズムに基づいた構造で投稿文を生成' },
                { step: '03', title: 'そのまま投稿', desc: '投稿文＋画像プロンプトをコピーして活用' },
              ].map(item => (
                <div key={item.step} className="text-center">
                  <div className="text-3xl font-black text-blue-900 mb-2">{item.step}</div>
                  <div className="font-bold text-white text-sm mb-1">{item.title}</div>
                  <div className="text-gray-500 text-xs leading-relaxed">{item.desc}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-gray-900 mt-16 py-6 text-center text-gray-600 text-xs">
        X投稿オプティマイザー — Powered by Claude Sonnet 4.6 & Next.js
      </footer>
    </div>
  )
}
