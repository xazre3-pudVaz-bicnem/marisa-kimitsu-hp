/**
 * Claude の呼び出し（記事を書く・題材を作る）の共通の入口（2026-12-07 夜から）。
 *
 * 依頼者の指示「他にも費用が無駄にかさんでるサイトは安く抑えれるようにして　なるべくクオリティを落とさずに」で、
 * 記事は Sonnet 4.6 → Sonnet 5.5（同じく考えない・effort high）、題材の候補は Sonnet 4.6 → Haiku 5.5（effort high・ストリーミング）に移した。
 * どちらの呼び出しも、ここを通す：
 *   - 応答は stop_reason を先に見る。end_turn だけが書き終わった答え。max_tokens（途中で切れた）・refusal（断られた。
 *     stop_details.category を残す）・そのほかは失敗として投げる（途中までの文を公開・保存しない）
 *   - 本文は content のうち type が text のブロックだけをつなぐ（新しいモデルの応答は thinking のブロックから始まることがある。content[0] を読まない）
 *   - 安全網：新しいモデルへの呼び出しが HTTP 400 invalid_request_error か 404 not_found_error で断られたら、その手順だけ1回、
 *     前のモデル・前の依頼の形（previous）でやり直し、modelFallback（step・from・to・status・message）を実行の記録に残す。
 *     429・5xx・時間切れ（SDK の再試行に任せる）、refusal、検査の不合格では前のモデルに戻さない
 *   - 時間：deadlineMs（実行の持ち時間の残り）を過ぎたら打ち切る（ストリーミングでは SDK の timeout が応答の頭までしか効かないため）
 */
import Anthropic from '@anthropic-ai/sdk'

export type ClaudeUsage = {
  input_tokens: number
  output_tokens: number
  cache_creation_input_tokens: number
  cache_read_input_tokens: number
}

/** 1回の API の呼び出しの記録（実行の記録 blog/runs/… に残す） */
export type ClaudeCallLog = {
  /** 手順（write・topics・topics-half） */
  step: string
  model: string
  stopReason: string | null
  /** refusal のときの stop_details.category */
  category?: string | null
  usage: ClaudeUsage
  /** 下の PRICES での目安（米ドル） */
  costUsd: number
  ms: number
}

/** 安全網が働いたとき（新しいモデルが 400／404 で断り、前のモデルでやり直した） */
export type ModelFallback = { step: string; from: string; to: string; status: number; message: string }

/** 料金（米ドル / 100 万トークン）。Haiku 5.5 は入力が 10 万トークン以下のときの料金（超えると入力 $0.50・出力 $2.50） */
export const PRICES: Record<string, { input: number; output: number; cacheWrite: number; cacheRead: number }> = {
  'claude-sonnet-5-5': { input: 2, output: 10, cacheWrite: 2.5, cacheRead: 0.1 },
  'claude-haiku-5-5': { input: 0.1, output: 0.5, cacheWrite: 0.125, cacheRead: 0.01 },
  'claude-sonnet-4-6': { input: 3, output: 15, cacheWrite: 3.75, cacheRead: 0.3 },
}

export function costUsd(model: string, u: ClaudeUsage): number {
  const p = PRICES[model]
  if (!p) return 0
  const prompt = u.input_tokens + u.cache_creation_input_tokens + u.cache_read_input_tokens
  const k = model === 'claude-haiku-5-5' && prompt > 100_000 ? 5 : 1
  const usd =
    (u.input_tokens * p.input * k + u.output_tokens * p.output * k + u.cache_creation_input_tokens * p.cacheWrite * k + u.cache_read_input_tokens * p.cacheRead * k) /
    1e6
  return Number(usd.toFixed(6))
}

export const sumUsage = (logs: { usage: ClaudeUsage }[]): ClaudeUsage =>
  logs.reduce(
    (s, l) => ({
      input_tokens: s.input_tokens + l.usage.input_tokens,
      output_tokens: s.output_tokens + l.usage.output_tokens,
      cache_creation_input_tokens: s.cache_creation_input_tokens + l.usage.cache_creation_input_tokens,
      cache_read_input_tokens: s.cache_read_input_tokens + l.usage.cache_read_input_tokens,
    }),
    { input_tokens: 0, output_tokens: 0, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 },
  )

export const sumCost = (logs: { costUsd: number }[]) => Number(logs.reduce((s, l) => s + l.costUsd, 0).toFixed(6))

/** 応答が書き終わっていない（max_tokens・refusal など）。この試みは失敗（公開も保存もしない） */
export class ClaudeStopError extends Error {
  constructor(
    readonly stopReason: string,
    readonly category: string | null,
    message: string,
  ) {
    super(message)
    this.name = 'ClaudeStopError'
  }
}

/** 依頼の中身（API にそのまま送る）。stream は付けない（ClaudeRequest の stream で決める） */
export type ClaudeBody = Record<string, unknown> & { model: string; max_tokens: number }

export type ClaudeRequest = {
  /** 手順の名前（記録用） */
  step: string
  /** 新しいモデルへの依頼 */
  body: ClaudeBody
  /** true ならストリーミング（client.messages.stream） */
  stream: boolean
  /** 安全網：前のモデル・前の依頼の形（ストリーミングなし）。無ければ前のモデルに戻さない */
  previous?: ClaudeBody
  /** この時刻（Date.now() の値）を過ぎたら打ち切る */
  deadlineMs?: number
  /** API の応答ごとに呼ぶ（書き終わっていない応答も。費用の集計に使う） */
  onCall?: (log: ClaudeCallLog) => void
  /** 前のモデルに戻すときに呼ぶ（やり直しの前） */
  onFallback?: (fb: ModelFallback) => void
}

export type ClaudeResult = { text: string; model: string; log: ClaudeCallLog; modelFallback?: ModelFallback }

/** 安全網の対象か（新しいモデルへの依頼そのものが断られた：400 invalid_request_error・404 not_found_error）。対象なら HTTP の番号 */
export function fallbackStatus(err: unknown): 400 | 404 | null {
  if (!(err instanceof Anthropic.APIError)) return null
  const body = err.error as { error?: { type?: unknown } } | undefined
  const type = err.type ?? (typeof body?.error?.type === 'string' ? body.error.type : null)
  if (err.status === 400 && type === 'invalid_request_error') return 400
  if (err.status === 404 && type === 'not_found_error') return 404
  return null
}

const errorText = (err: unknown) => (err instanceof Error ? err.message : String(err)).slice(0, 300)

async function send(client: Anthropic, req: ClaudeRequest, body: ClaudeBody, stream: boolean): Promise<ClaudeResult> {
  const left = req.deadlineMs === undefined ? undefined : req.deadlineMs - Date.now()
  if (left !== undefined && left <= 0) throw new Error(`${req.step}: 実行の持ち時間が残っていないため、${body.model} を呼びませんでした`)
  const options = left === undefined ? undefined : { signal: AbortSignal.timeout(left) }
  const t0 = Date.now()
  let msg: Anthropic.Message
  try {
    msg = stream
      ? await client.messages.stream(body as unknown as Anthropic.MessageStreamParams, options).finalMessage()
      : await client.messages.create(body as unknown as Anthropic.MessageCreateParamsNonStreaming, options)
  } catch (err) {
    if (err instanceof Anthropic.APIUserAbortError && left !== undefined) {
      throw new Error(`${req.step}: 実行の持ち時間（残り ${Math.round(left / 1000)} 秒）を過ぎたので ${body.model} の呼び出しを打ち切りました`)
    }
    throw err
  }
  const u = (msg.usage ?? {}) as Partial<Record<keyof ClaudeUsage, number | null>>
  const usage: ClaudeUsage = {
    input_tokens: u.input_tokens ?? 0,
    output_tokens: u.output_tokens ?? 0,
    cache_creation_input_tokens: u.cache_creation_input_tokens ?? 0,
    cache_read_input_tokens: u.cache_read_input_tokens ?? 0,
  }
  const stopReason = (msg.stop_reason as string | null) ?? null
  const category = stopReason === 'refusal' ? ((msg.stop_details as { category?: string | null } | null | undefined)?.category ?? null) : undefined
  const log: ClaudeCallLog = {
    step: req.step,
    model: body.model,
    stopReason,
    ...(category !== undefined ? { category } : {}),
    usage,
    costUsd: costUsd(body.model, usage),
    ms: Date.now() - t0,
  }
  req.onCall?.(log)
  if (stopReason === 'refusal') {
    throw new ClaudeStopError('refusal', category ?? null, `${req.step}: ${body.model} が依頼を断りました（refusal・category: ${category ?? 'なし'}）`)
  }
  if (stopReason === 'max_tokens') {
    throw new ClaudeStopError('max_tokens', null, `${req.step}: ${body.model} の応答が max_tokens（${body.max_tokens}）で途中で切れました`)
  }
  if (stopReason !== 'end_turn') {
    throw new ClaudeStopError(String(stopReason), null, `${req.step}: ${body.model} の応答が書き終わっていません（stop_reason: ${stopReason}）`)
  }
  const text = msg.content
    .filter((b): b is Anthropic.TextBlock => b.type === 'text')
    .map((b) => b.text)
    .join('')
  return { text, model: body.model, log }
}

/**
 * 1つの手順を呼ぶ。新しいモデル（body）が 400 invalid_request_error / 404 not_found_error で断ったときだけ、
 * 前のモデル・前の形（previous、ストリーミングなし）で1回だけやり直す
 */
export async function callClaude(client: Anthropic, req: ClaudeRequest): Promise<ClaudeResult> {
  try {
    return await send(client, req, req.body, req.stream)
  } catch (err) {
    const status = fallbackStatus(err)
    if (!req.previous || status === null) throw err
    const fb: ModelFallback = { step: req.step, from: req.body.model, to: req.previous.model, status, message: errorText(err) }
    console.warn(JSON.stringify({ evt: 'blog.modelFallback', ...fb }))
    req.onFallback?.(fb)
    const r = await send(client, req, req.previous, false)
    return { ...r, modelFallback: fb }
  }
}
