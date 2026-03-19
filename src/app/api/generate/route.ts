import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { FormData, GeneratedOutput } from '@/types'

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

function buildPrompt(data: FormData): string {
  const toneMap = {
    casual: 'カジュアルで親しみやすい口調。絵文字は最小限',
    logical: '論理的・構造的な口調。データや数字を積極活用',
    expert: '専門家・権威ある口調。専門用語を適度に使用',
    straight: 'ストレートで率直な口調。余計な装飾なし',
  }

  const formatInstruction = data.format === 'thread'
    ? `スレッド形式（5〜10投稿）で生成。各投稿は改行で区切り「---THREAD_BREAK---」を挿入`
    : '単体投稿（140字以内）で生成'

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

【出力形式】
必ず以下のJSON形式で返すこと（余分なテキストなし、JSONのみ）:

{
  "mainPost": "メイン投稿文（${data.format === 'thread' ? '1投稿目のみ' : '140字以内'}）",
  ${data.format === 'thread' ? '"threadPosts": ["2投稿目", "3投稿目", "...", "最終投稿（CTA控えめ）"],' : ''}
  "explanation": "この投稿の狙い・伸ばしポイント・アルゴリズム的な意図（200字程度）",
  "imagePrompts": [
    {
      "title": "サムネイル案1",
      "prompt": "English prompt for Stable Diffusion/Flux/DALL-E: minimalist design, bold typography, high contrast, white or solid color background, mobile-friendly, no clutter, professional layout, [specific visual elements based on content]",
      "negativePrompt": "complex background, low contrast, small text, cluttered, busy design, realistic photography",
      "useCase": "1枚目サムネイル用"
    },
    {
      "title": "カルーセル表紙案",
      "prompt": "English prompt: clean infographic style, bold headline text, minimal icons, strong contrast, flat design, [content-specific elements]",
      "negativePrompt": "photorealistic, complex, dark background with dark text, serif fonts",
      "useCase": "カルーセル1枚目"
    },
    {
      "title": "引用・データビジュアル案",
      "prompt": "English prompt: data visualization style, bold numbers, clean chart or stat display, high contrast color scheme, minimalist, [specific numbers/stats from content]",
      "negativePrompt": "complex charts, low contrast, small text, realistic photography",
      "useCase": "データ強調・引用投稿用"
    }
  ]
}`
}

export async function POST(req: NextRequest) {
  try {
    const body: FormData = await req.json()

    if (!body.keywords || !body.genre || !body.content || !body.target) {
      return NextResponse.json({ error: '必須フィールドが不足しています' }, { status: 400 })
    }

    const prompt = buildPrompt(body)

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 3000,
      messages: [{ role: 'user', content: prompt }],
    })

    const rawText = message.content[0].type === 'text' ? message.content[0].text : ''

    // JSON抽出（コードブロックの可能性も考慮）
    const jsonMatch = rawText.match(/```json\n?([\s\S]*?)\n?```/) || rawText.match(/(\{[\s\S]*\})/)
    if (!jsonMatch) {
      return NextResponse.json({ error: 'AI応答のパースに失敗しました', raw: rawText }, { status: 500 })
    }

    const parsed: GeneratedOutput = JSON.parse(jsonMatch[1] || jsonMatch[0])

    return NextResponse.json(parsed)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
