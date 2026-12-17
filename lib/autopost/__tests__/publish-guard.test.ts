// 自動投稿の公開前の検査（2026-12-16）の試験。API は呼ばない（書く・直す関数を差し替える）。実行：npm test
import { test } from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { articleProblems, descriptionOf, pickTopic, runDailyPost, TOPICS, MIN_ARTICLE_CHARS, type AutoTopic, type PostStore, type Topic } from '../generate'
import { failsContentGuard } from '@/lib/blog'
import { PHONE } from '@/lib/constants'
import { courseById, yen } from '@/data/menu'

const para = '仕事帰りの時間に、首と肩まわりをゆっくりほぐすコースを選ぶ方がいます。強さは最初に伝えていただければ、その場で合わせます。'
const price = yen(courseById('body-70')!.price)
const goodBody = [
  '## 仕事帰りに寄るとき',
  ...Array(20).fill(para),
  `もみほぐし 計70分は${price}です（[メニュー・料金](/menu)）。`,
  `ご予約は[ご予約方法](/reservation)から。お電話は${PHONE}です。`,
].join('\n\n')
const badBody = goodBody.replace('ゆっくりほぐすコース', 'マッサージのコース')

test('検査：決まりに合う記事は通す', () => {
  assert.ok(goodBody.length >= MIN_ARTICLE_CHARS)
  assert.deepEqual(articleProblems(goodBody), [])
})

test('検査：禁止の言葉・料金表に無い金額・違う営業時間・違う電話番号・外のリンク・無いページへのリンクを止める', () => {
  const redirects: { source: string }[] = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'data/redirects.json'), 'utf8'))
  const p = articleProblems(
    [
      goodBody,
      '肩こりに効くマッサージ。',
      '通常は¥4,980のところ。',
      '夜22時まで営業しています。',
      'お電話は0439-00-1234まで。',
      '[外のサイト](https://example.com/)',
      `[消したページ](${redirects[0].source})`,
    ].join('\n\n'),
  ).join('\n')
  assert.match(p, /「マッサージ」を使わない/)
  assert.match(p, /「肩こり」を使わない/)
  assert.match(p, /料金表に無い金額「¥4,980」/)
  assert.match(p, /店の営業時間と違う「夜?22時まで」/)
  assert.match(p, /違う番号「0439-00-1234」/)
  assert.match(p, /外のサイトへのリンク/)
  assert.match(p, /サイトに無いページへのリンク/)
})

test('検査：URL をそのまま書く・題つきのリンク・「‐」の電話番号・ハイフンの無い番号も止める（2026-12-16 レビュー）', () => {
  const p = articleProblems(
    [
      goodBody,
      'くわしくは https://beauty.hotpepper.jp/kr/slnH000777799/ を見てください。',
      '[外のサイト](https://example.com/ "題")',
      'お電話は0439‐27‐1234まで。',
      'または 0120123456 へ。',
    ].join('\n\n'),
  ).join('\n')
  assert.match(p, /URL「https:\/\/beauty\.hotpepper\.jp/)
  assert.match(p, /外のサイトへのリンク「https:\/\/example\.com\/」/)
  assert.match(p, /違う番号「0439-27-1234」/)
  assert.match(p, /違う番号「0120123456」/)
  // 店の電話番号は、ハイフンがあってもなくても通す
  assert.deepEqual(articleProblems(`${goodBody}\n\nお電話は${PHONE.replace(/-/g, '')}です。`), [])
})

test('検査：保存する形（題名・説明・タグ）でも、サイトが記事を出す検査と同じものを通す（2026-12-16 レビュー）', () => {
  const topic = { title: '仕事帰りに寄るときの、首と肩まわりの過ごし方', tags: ['仕事帰り 肩まわり'] }
  // 最初の段落が 1 文で 120 文字を超え、120 文字目が「効果」で終わる → 説明が「…効果」で切れる
  const long = 'あ'.repeat(118) + '効果をうたうものではありませんが、時間の使い方の一つとしてお読みください。'
  const body = [long, ...Array(20).fill(para)].join('\n\n')
  assert.deepEqual(articleProblems(body), [], '本文だけなら通る')
  assert.ok(failsContentGuard({ ...topic, description: descriptionOf(body), content: body }), 'サイトは説明で止める')
  assert.ok(articleProblems(body, topic).some((x) => x.includes('記事の説明')), '公開前の検査も止める')
  // 文の終わりが 120 文字の中にあれば、そこで切る（意味の変わる切り方をしない）
  const two = 'い'.repeat(110) + '。' + '効果をうたうものではありません。'
  assert.ok(two.length > 120)
  assert.equal(descriptionOf(two), 'い'.repeat(110) + '。')
  assert.deepEqual(articleProblems([two, ...Array(20).fill(para)].join('\n\n'), topic), [])
})

/** 試験用の保存先（メモリ。Vercel Blob には書かない） */
function memoryStore() {
  const saved: { topic: Topic; body: string }[] = []
  let released = 0
  const store: PostStore = {
    kind: 'file',
    acquireLock: async () => ({ ok: true, ref: 'test-lock' }),
    listExistingSlugs: async () => [],
    listExistingPosts: async () => [],
    save: async (_ref, input) => {
      saved.push({ topic: input.topic, body: input.body })
      return { slug: input.topic.slug, path: `memory/${input.topic.slug}.md` }
    },
    release: async () => {
      released++
    },
  }
  return { store, saved, released: () => released }
}

test('実行：検査に落ちた記事は1回だけ直させ、通れば公開する', async () => {
  const m = memoryStore()
  const revised: string[][] = []
  const r = await runDailyPost({
    store: m.store,
    write: async () => badBody,
    revise: async (_t, _body, problems) => {
      revised.push(problems)
      return goodBody
    },
  })
  assert.equal(r.status, 'published')
  assert.equal(revised.length, 1)
  assert.match(revised[0].join('\n'), /マッサージ/)
  assert.equal(m.saved.length, 1)
  assert.equal(m.saved[0].body, goodBody)
})

test('実行：直しても落ちる記事は公開しない（別の題材を試し、どれも落ちれば失敗。下書きも置かない）', async () => {
  const m = memoryStore()
  let writes = 0
  const r = await runDailyPost({
    store: m.store,
    write: async () => {
      writes++
      return badBody
    },
    revise: async () => badBody,
  })
  assert.equal(r.status, 'failed')
  assert.equal(m.saved.length, 0)
  assert.equal(m.released(), 1)
  assert.ok(writes >= 2, `別の題材も試す（試した数 ${writes}）`)
  assert.ok(r.attempts?.every((a) => !a.ok && /公開前の検査に通りませんでした/.test(a.reason ?? '')))
})

test('題材：題名・キーワードが決まりに合わない自動の題材は選ばない', () => {
  const auto = (slug: string, title: string, tags: string[], createdAt: string): AutoTopic => ({
    title, slug, category: 'beginner', tags, source: 'auto', createdAt, factsUsed: ['hours'], searchIntent: '試験用の検索意図です',
  })
  const bad = auto('bad-topic', '肩こりに効くマッサージの選び方', ['肩こり マッサージ'], '2026-12-01T00:00:00Z')
  const ok = auto('ok-topic', '長い運転のあとに、首と肩まわりをほぐす時間をつくる', ['運転 首 肩', 'もみほぐし'], '2026-12-02T00:00:00Z')
  const allStaticUsed = TOPICS.map((t) => t.slug)
  assert.equal(pickTopic(allStaticUsed, [bad, ok], [], '2026-12-16')?.slug, 'ok-topic')
})
