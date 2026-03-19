import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { FormData, GeneratedOutput } from '@/types'

function buildPrompt(data: FormData): string {
  const toneMap = {
    casual: 'カジュアルで親しみやすい口調。絵文字は最小限',
    logical: '論理的・構造的な口調。データや数字を積極活用',
    expert: '専門家・権威ある口調。専門用語を適度に使用',
    straight: 'ストレートで率直な口調。余計な装飾なし',
  }

  const formatInstruction = data.format === 'thread'
    ? 'スレッド形式（5〜10投稿）で生成'
    : '単体投稿（140字以内）で生成'

  const threadField = data.format === 'thread'
    ? `"threadPosts": ["2投稿目のテキスト", "3投稿目のテキスト", "4投稿目のテキスト", "5投稿目のテキスト"],`
    : ''

  return `あなたはXアルゴリズム最適化の専門家です。
以下の情報をもとに、インプレッションを最大化する投稿文と画像生成プロンプトを作成してください。

【入力情報】
- キーワード: ${data.keywords}
- 発信ジャンル: ${data.genre}
- 伝えたい内容: ${data.content}
- 口調: ${toneMap[data.tone]}
- ターゲット層: ${data.target}
- 投稿形式: ${formatInstruction}

【投稿文の生成ルール（必須）】
1. 冒頭3行でスクロールストップ（最も重要な情報・衝撃的な事実・強い問いかけ）
2. 結論先出し（最初に答えを言う）
3. 数字・具体例を必ず入れる
4. ハッシュタグは使わない
5. 絵文字は最小限（使うなら1〜2個まで）
6. 1文を短く（12〜18文字が理想）
7. 構造：課題提示 → 解決策 → メリット
8. CTAは控えめに（押しつけない）
9. 保存されやすい・引用されやすい内容にする

【重要：出力形式】
必ず以下のJSON形式「のみ」を返すこと。説明文・前置き・コードブロック記号（\`\`\`）は一切不要。JSONだけを返す。

{
  "mainPost": "メイン投稿文",
  ${threadField}
  "explanation": "この投稿の狙い・伸ばしポイント・アルゴリズム的な意図（200字程度）",
  "imagePrompts": [
    {
      "title": "サムネイル案1",
      "prompt": "minimalist design, bold typography, high contrast, white solid background, mobile-friendly, no clutter, professional layout, relevant visual for the topic",
      "negativePrompt": "complex background, low contrast, small text, cluttered, busy design, realistic photography",
      "useCase": "1枚目サムネイル用"
    },
    {
      "title": "カルーセル表紙案",
      "prompt": "clean infographic style, bold headline text, minimal icons, strong contrast, flat design, topic-specific visual elements",
      "negativePrompt": "photorealistic, complex, dark background with dark text, serif fonts",
      "useCase": "カルーセル1枚目"
    },
    {
      "title": "引用・データビジュアル案",
      "prompt": "data visualization style, bold numbers, clean stat display, high contrast color scheme, minimalist, relevant statistics",
      "negativePrompt": "complex charts, low contrast, small text, realistic photography",
      "useCase": "データ強調・引用投稿用"
    }
  ]
}`
}

function extractJSON(text: string): string | null {
  // コードブロック内のJSONを試す
  const codeBlock = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/)
  if (codeBlock) return codeBlock[1]

  // 最初の { から最後の } を抽出
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start !== -1 && end !== -1 && end > start) {
    return text.slice(start, end + 1)
  }

  return null
}

export async function POST(req: NextRequest) {
  // APIキー確認
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey || apiKey === 'your_anthropic_api_key_here') {
    return NextResponse.json(
      { error: 'ANTHROPIC_API_KEYが設定されていません。Vercelの環境変数を確認してください。' },
      { status: 500 }
    )
  }

  let body: FormData
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'リクエストの解析に失敗しました' }, { status: 400 })
  }

  if (!body.keywords || !body.genre || !body.content || !body.target) {
    return NextResponse.json({ error: '必須フィールドが不足しています' }, { status: 400 })
  }

  const client = new Anthropic({ apiKey })

  let rawText = ''
  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 4000,
      messages: [{ role: 'user', content: buildPrompt(body) }],
    })
    rawText = message.content[0].type === 'text' ? message.content[0].text : ''
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    if (msg.includes('401') || msg.includes('authentication')) {
      return NextResponse.json({ error: 'APIキーが無効です。正しいAnthropic APIキーを設定してください。' }, { status: 500 })
    }
    if (msg.includes('429')) {
      return NextResponse.json({ error: 'APIの利用制限に達しました。しばらく待ってから再試行してください。' }, { status: 429 })
    }
    return NextResponse.json({ error: `API呼び出しエラー: ${msg}` }, { status: 500 })
  }

  const jsonStr = extractJSON(rawText)
  if (!jsonStr) {
    return NextResponse.json(
      { error: 'AI応答のパースに失敗しました。再試行してください。', raw: rawText.slice(0, 200) },
      { status: 500 }
    )
  }

  let parsed: GeneratedOutput
  try {
    parsed = JSON.parse(jsonStr)
  } catch {
    return NextResponse.json(
      { error: 'JSON解析エラー。再試行してください。', raw: jsonStr.slice(0, 200) },
      { status: 500 }
    )
  }

  if (!parsed.mainPost || !parsed.explanation || !parsed.imagePrompts) {
    return NextResponse.json(
      { error: 'AI応答が不完全です。再試行してください。' },
      { status: 500 }
    )
  }

  return NextResponse.json(parsed)
}
