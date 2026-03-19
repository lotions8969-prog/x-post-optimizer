'use client'

import { useState } from 'react'
import { GeneratedOutput } from '@/types'

interface Props {
  output: GeneratedOutput
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button onClick={copy} className="btn-secondary flex items-center gap-1.5">
      {copied ? (
        <><svg className="w-3.5 h-3.5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg><span className="text-green-400">コピー済み</span></>
      ) : (
        <><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>コピー</>
      )}
    </button>
  )
}

function CharCounter({ text }: { text: string }) {
  const count = text.length
  const isOver = count > 140
  return (
    <span className={`text-xs font-mono ${isOver ? 'text-red-400' : 'text-gray-500'}`}>
      {count}/140字
    </span>
  )
}

export default function OutputPanel({ output }: Props) {
  const [activeTab, setActiveTab] = useState<'post' | 'thread' | 'image'>('post')

  const allThreadText = output.threadPosts
    ? [output.mainPost, ...output.threadPosts].join('\n\n---\n\n')
    : output.mainPost

  const tabs = [
    { id: 'post' as const, label: '投稿文', icon: '📝' },
    ...(output.threadPosts ? [{ id: 'thread' as const, label: 'スレッド', icon: '🧵' }] : []),
    { id: 'image' as const, label: '画像プロンプト', icon: '🎨' },
  ]

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-800 pb-0">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2.5 text-sm font-medium rounded-t-lg transition-all -mb-px border-b-2 ${
              activeTab === tab.id
                ? 'text-blue-400 border-blue-500 bg-blue-900/10'
                : 'text-gray-500 border-transparent hover:text-gray-300'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* 通常投稿 */}
      {activeTab === 'post' && (
        <div className="space-y-4">
          <div className="card">
            <div className="flex items-center justify-between mb-3">
              <span className="tag">最適化済み投稿文</span>
              <div className="flex items-center gap-3">
                <CharCounter text={output.mainPost} />
                <CopyButton text={output.mainPost} />
              </div>
            </div>
            {/* Xライクなプレビュー */}
            <div className="flex gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-700 flex-shrink-0 flex items-center justify-center text-gray-400 text-sm font-bold">
                You
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-sm">あなたのアカウント</span>
                  <span className="text-gray-500 text-sm">@username</span>
                </div>
                <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{output.mainPost}</p>
                <div className="mt-3 flex gap-6 text-gray-600 text-sm">
                  <span className="flex items-center gap-1.5 hover:text-blue-400 cursor-pointer transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"/></svg>
                    返信
                  </span>
                  <span className="flex items-center gap-1.5 hover:text-green-400 cursor-pointer transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                    RT
                  </span>
                  <span className="flex items-center gap-1.5 hover:text-red-400 cursor-pointer transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"/></svg>
                    いいね
                  </span>
                  <span className="flex items-center gap-1.5 hover:text-blue-400 cursor-pointer transition-colors">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"/></svg>
                    保存
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 解説 */}
          <div className="card bg-amber-950/20 border-amber-900/40">
            <div className="section-title text-amber-300">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
              AIの狙い・伸ばしポイント
            </div>
            <p className="text-amber-200/80 text-sm leading-relaxed">{output.explanation}</p>
          </div>
        </div>
      )}

      {/* スレッド */}
      {activeTab === 'thread' && output.threadPosts && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <CopyButton text={allThreadText} />
          </div>
          {/* 1投稿目 */}
          <ThreadPost index={1} text={output.mainPost} isFirst />
          {output.threadPosts.map((post, i) => (
            <ThreadPost key={i} index={i + 2} text={post} />
          ))}
        </div>
      )}

      {/* 画像プロンプト */}
      {activeTab === 'image' && (
        <div className="space-y-4">
          <p className="text-sm text-gray-400">Stable Diffusion / Flux / DALL-E など各画像生成AIで使用できるプロンプトです。</p>
          {output.imagePrompts.map((img, i) => (
            <div key={i} className="card space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-white">{img.title}</span>
                  <span className="ml-2 tag">{img.useCase}</span>
                </div>
                <CopyButton text={img.prompt} />
              </div>
              <div>
                <div className="text-xs text-green-400 font-medium mb-1 uppercase tracking-wide">Prompt</div>
                <div className="bg-gray-950 rounded-xl p-3 text-sm text-gray-300 font-mono leading-relaxed border border-gray-800">
                  {img.prompt}
                </div>
              </div>
              {img.negativePrompt && (
                <div>
                  <div className="text-xs text-red-400 font-medium mb-1 uppercase tracking-wide">Negative Prompt</div>
                  <div className="bg-gray-950 rounded-xl p-3 text-sm text-red-300/70 font-mono leading-relaxed border border-gray-800">
                    {img.negativePrompt}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ThreadPost({ index, text, isFirst }: { index: number; text: string; isFirst?: boolean }) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center">
        <div className="w-10 h-10 rounded-full bg-gray-700 flex-shrink-0 flex items-center justify-center text-gray-400 text-xs font-bold">
          {index}
        </div>
        {!isFirst && <div className="w-0.5 h-4 bg-gray-800 mt-1" />}
      </div>
      <div className="flex-1 card mb-0">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs text-gray-500">{index}投稿目</span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 font-mono">{text.length}字</span>
            <CopyButton text={text} />
          </div>
        </div>
        <p className="text-[15px] leading-relaxed whitespace-pre-wrap">{text}</p>
      </div>
    </div>
  )
}
