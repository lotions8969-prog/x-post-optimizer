'use client'

import { useState } from 'react'
import { FormData, Tone, PostFormat, TONE_LABELS, FORMAT_LABELS } from '@/types'

interface Props {
  onSubmit: (data: FormData) => void
  loading: boolean
}

const TONE_OPTIONS: { value: Tone; emoji: string; desc: string }[] = [
  { value: 'casual', emoji: '😊', desc: '親しみやすく' },
  { value: 'logical', emoji: '📊', desc: 'データ重視' },
  { value: 'expert', emoji: '🎯', desc: '権威・専門家' },
  { value: 'straight', emoji: '⚡', desc: '率直・シンプル' },
]

export default function InputForm({ onSubmit, loading }: Props) {
  const [form, setForm] = useState<FormData>({
    keywords: '',
    genre: '',
    content: '',
    tone: 'straight',
    target: '',
    format: 'single',
  })

  const set = (key: keyof FormData, value: string) =>
    setForm(prev => ({ ...prev, [key]: value }))

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(form)
  }

  const isValid = form.keywords && form.genre && form.content && form.target

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* キーワード */}
      <div>
        <label className="label">
          キーワード <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          className="input-field"
          placeholder="例: 営業, 成約率, クロージング"
          value={form.keywords}
          onChange={e => set('keywords', e.target.value)}
          required
        />
      </div>

      {/* 発信ジャンル */}
      <div>
        <label className="label">
          発信ジャンル <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          className="input-field"
          placeholder="例: ビジネス / マーケティング / 自己啓発 / 副業"
          value={form.genre}
          onChange={e => set('genre', e.target.value)}
          required
        />
      </div>

      {/* 伝えたい内容 */}
      <div>
        <label className="label">
          伝えたい内容 <span className="text-red-400">*</span>
          <span className="text-gray-500 font-normal ml-2">（箇条書きOK）</span>
        </label>
        <textarea
          className="input-field resize-none"
          rows={5}
          placeholder={`例:\n・成約率を3倍にした具体的な方法\n・クロージングで失敗する人の共通点\n・今日から使えるトーク術`}
          value={form.content}
          onChange={e => set('content', e.target.value)}
          required
        />
      </div>

      {/* ターゲット層 */}
      <div>
        <label className="label">
          ターゲット層 <span className="text-red-400">*</span>
        </label>
        <input
          type="text"
          className="input-field"
          placeholder="例: BtoB営業マン / 20代社会人 / 経営者・起業家"
          value={form.target}
          onChange={e => set('target', e.target.value)}
          required
        />
      </div>

      {/* 口調 */}
      <div>
        <label className="label">口調</label>
        <div className="grid grid-cols-2 gap-3">
          {TONE_OPTIONS.map(opt => (
            <button
              key={opt.value}
              type="button"
              onClick={() => set('tone', opt.value)}
              className={`flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                form.tone === opt.value
                  ? 'border-blue-500 bg-blue-900/30 text-white'
                  : 'border-gray-700 bg-gray-800/50 text-gray-400 hover:border-gray-500'
              }`}
            >
              <span className="text-xl">{opt.emoji}</span>
              <div>
                <div className="text-sm font-medium">{TONE_LABELS[opt.value]}</div>
                <div className="text-xs text-gray-500">{opt.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 投稿形式 */}
      <div>
        <label className="label">投稿形式</label>
        <div className="grid grid-cols-2 gap-3">
          {(['single', 'thread'] as PostFormat[]).map(fmt => (
            <button
              key={fmt}
              type="button"
              onClick={() => set('format', fmt)}
              className={`p-3 rounded-xl border transition-all text-sm font-medium ${
                form.format === fmt
                  ? 'border-blue-500 bg-blue-900/30 text-white'
                  : 'border-gray-700 bg-gray-800/50 text-gray-400 hover:border-gray-500'
              }`}
            >
              {fmt === 'single' ? '📝 ' : '🧵 '}{FORMAT_LABELS[fmt]}
            </button>
          ))}
        </div>
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={!isValid || loading}
        className="btn-primary w-full text-base"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
            </svg>
            AI生成中...
          </span>
        ) : (
          '投稿を最適化生成する'
        )}
      </button>
    </form>
  )
}
