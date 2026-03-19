export type Tone = 'casual' | 'logical' | 'expert' | 'straight'
export type PostFormat = 'single' | 'thread'

export interface FormData {
  keywords: string
  genre: string
  content: string
  tone: Tone
  target: string
  format: PostFormat
}

export interface GeneratedOutput {
  mainPost: string
  threadPosts?: string[]
  explanation: string
  imagePrompts: ImagePrompt[]
}

export interface ImagePrompt {
  title: string
  prompt: string
  negativePrompt?: string
  useCase: string
}

export const TONE_LABELS: Record<Tone, string> = {
  casual: 'カジュアル',
  logical: '論理的',
  expert: '専門家',
  straight: 'ストレート',
}

export const FORMAT_LABELS: Record<PostFormat, string> = {
  single: '通常投稿（140字）',
  thread: 'スレッド（5〜10投稿）',
}
