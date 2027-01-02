import { test } from 'node:test'
import assert from 'node:assert/strict'
import { appendFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import zlib from 'node:zlib'

/* 用量统计回归测试。夹具全部写进系统临时目录，不碰 ~/.dsh 的真实日志。
   事件时间取「北京时间今天 20:00 / 20:05」：一定在当天且永远是空闲档，
   这样期望金额不随运行日期 / 星期几变化。 */
const PLUGIN_URL = new URL('../index.js', import.meta.url).href
let importSeq = 0
async function loadPlugin(dshHome) {
  process.env.DSH_HOME = dshHome
  return import(PLUGIN_URL + '?test=' + (++importSeq))
}

function beijingTodayAt(hour, minute = 0) {
  const bj = new Date(Date.now() + 8 * 3600 * 1000)
  const day = bj.toISOString().slice(0, 10)
  return Date.parse(day + 'T' + String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ':00+08:00')
}
const OFF1 = beijingTodayAt(20, 0)
const OFF2 = beijingTodayAt(20, 5)

function makeRoot(t) {
  const root = mkdtempSync(join(tmpdir(), 'fairy-usage-test-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  return root
}

const usage = (i, o, cr = 0, cw = 0) => ({ inputTokens: i, outputTokens: o, cacheReadTokens: cr, cacheWriteTokens: cw, totalTokens: i + o + cr + cw })
const header = (id, extra = {}) => ({ type: 'session', version: 4, id, createdAt: OFF1 - 3600000, cwd: 'C:/fixture', isSeeded: false, delegationDepth: 0, ...extra })
const am = (seq, time, turn, step, u, model = 'deepseek-flash') => ({ type: 'assistant/message', seq, time, data: { turn, step, message: { source: { kind: 'model', provider: 'deepseek-account', model } }, usage: u } })
const chunk = (type, extra = {}) => ({ type: 'chunk', chunk: { type, ...extra } })
const attempt = (seq, time, turn, step, u, { finish = false } = {}) => ({
  type: 'assistant/attempt', seq, time,
  data: { turn, step, stream: [
    chunk('usage', { usage: u }),
    ...(finish ? [chunk('finish', { reason: { kind: 'error' } })] : []),
  ] },
})
const endSeed = (seq, time, data) => ({ type: 'session/end-seed', seq, time, data })
const retryStarted = (seq, time, turn, step) => ({ type: 'llm/retry-started', seq, time, data: { turn, step, retryId: 'r' + seq } })
const summary = (seq, time, model, u) => ({ type: 'compaction/summary', seq, time, data: { compactionId: 'c' + seq, summary: '<omitted>', rawOutput: [], llmStreamCall: true, provider: 'deepseek-account', model, maxTokens: 65536, usage: u } })

/* 每个事件一帧，方便模拟宿主追加写入与半帧截断 */
function framesOf(events) {
  return events.map((ev) => zlib.zstdCompressSync(Buffer.from(JSON.stringify(ev) + '\n', 'utf8')))
}
function writeLog(dshHome, project, dir, frames) {
  const folder = join(dshHome, 'sessions', project, dir)
  mkdirSync(folder, { recursive: true })
  const file = join(folder, 'session.v4.jsonl.zstd')
  writeFileSync(file, Buffer.concat(frames))
  return file
}

/* 2026 价目：flash 空闲 hit 0.02 / miss 1 / out 4（元/百万 token） */
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, actual + ' != ' + expected)

test('spawn 子会话照常计费、不重复；turn 只取主会话', async (t) => {
  const root = makeRoot(t)
  writeLog(root, 'proj', 'spawn-parent', framesOf([
    header('spawn-parent'),
    am(0, OFF1, 1, 1, usage(1_000_000, 1000)),
  ]))
  writeLog(root, 'proj', 'spawn-child', framesOf([
    header('spawn-child', { isSeeded: false, origin: 'subagent', parentSession: 'spawn-parent', delegationDepth: 1 }),
    am(0, OFF1, 1, 1, usage(500_000, 500)),
  ]))
  const out = (await loadPlugin(root)).collectUsage()
  assert.equal(out.today.calls, 2)
  assert.equal(out.today.miss, 1_500_000)
  assert.equal(out.today.out, 1500)
  close(out.today.cost, 1.506)
  /* 子会话 mtime 比父会话新，但 turn 仍取父主会话的 1.004，而不是子会话的 0.502 */
  assert.equal(out.turn.turn, 1)
  assert.equal(out.turn.calls, 1)
  close(out.turn.cost, 1.004)
})

test('seeded fork 去重：继承前缀不计，普通 data={} end-seed 不是切点', async (t) => {
  const root = makeRoot(t)
  writeLog(root, 'proj', 'parent', framesOf([
    header('parent'),
    am(1, OFF1, 1, 1, usage(1_000_000, 100)),
  ]))
  writeLog(root, 'proj', 'child', framesOf([
    header('child', { isSeeded: true, origin: 'subagent', parentSession: 'parent', delegationDepth: 1 }),
    am(1, OFF1, 1, 1, usage(1_000_000, 100)),          // 继承自父会话
    endSeed(2, OFF1, {}),                              // 普通 end-seed：不是继承标记
    am(3, OFF1, 1, 2, usage(700_000, 70)),             // 仍在继承前缀里
    endSeed(4, OFF1, { inherited: true }),             // 继承切点
    am(5, OFF2, 1, 1, usage(500_000, 50)),             // 子会话自己的
  ]))
  const out = (await loadPlugin(root)).collectUsage()
  assert.equal(out.today.calls, 2)
  assert.equal(out.today.miss, 1_500_000)
  assert.equal(out.today.out, 150)
  close(out.today.cost, 1.5006)
})

test('嵌套 seeded fork：以最后一个 inherited 标记为切点', async (t) => {
  const root = makeRoot(t)
  /* 父会话自己也是 seeded：标记之后才是它的自有事件 */
  writeLog(root, 'proj', 'parent', framesOf([
    header('parent', { isSeeded: true, origin: 'subagent' }),
    am(1, OFF1, 1, 1, usage(900_000, 90)),             // 来自祖父会话
    endSeed(2, OFF1, { inherited: true }),
    am(3, OFF1, 2, 1, usage(100_000, 10)),             // 父会话自有
  ]))
  writeLog(root, 'proj', 'child', framesOf([
    header('child', { isSeeded: true, origin: 'subagent' }),
    am(1, OFF1, 1, 1, usage(900_000, 90)),
    endSeed(2, OFF1, { inherited: true }),             // 父会话的标记：不是子会话自己的切点
    am(3, OFF1, 2, 1, usage(100_000, 10)),             // 继承自父会话
    endSeed(4, OFF1, { inherited: true }),             // 子会话自己的切点
    am(5, OFF2, 3, 1, usage(200_000, 20)),             // 子会话自有
  ]))
  const out = (await loadPlugin(root)).collectUsage()
  assert.equal(out.today.calls, 2)                     // 父自有 1 次 + 子自有 1 次
  assert.equal(out.today.miss, 300_000)
  assert.equal(out.today.out, 30)
  close(out.today.cost, 0.30012)
})

test('增量追加更晚的 inherited 标记时，剔除此前误收的继承事件', async (t) => {
  const root = makeRoot(t)
  const frames = framesOf([
    header('child', { isSeeded: true, origin: 'subagent' }),
    am(1, OFF1, 1, 1, usage(900_000, 90)),
    endSeed(2, OFF1, { inherited: true }),
    am(3, OFF1, 2, 1, usage(100_000, 10)),             // 父会话自有、被子会话复制：仍在继承前缀里
    endSeed(4, OFF1, { inherited: true }),             // 迟到的更晚切点（半帧截断后才写完）
    am(5, OFF2, 3, 1, usage(200_000, 20)),             // 子会话自有
  ])
  const file = writeLog(root, 'proj', 'child', [...frames.slice(0, 4), frames[4].subarray(0, 5)])
  const mod = await loadPlugin(root)
  let out = mod.collectUsage()
  /* 第二个标记只写了半帧：第一版解析暂时把 am(3) 当成子会话自有 */
  assert.equal(out.today.calls, 1)
  assert.equal(out.today.miss, 100_000)
  appendFileSync(file, Buffer.concat([frames[4].subarray(5), frames[5]]))
  out = mod.collectUsage()
  assert.equal(out.today.calls, 1)
  assert.equal(out.today.miss, 200_000)
  assert.equal(out.today.out, 20)
  close(out.today.cost, 0.20008)
})

test('compaction/summary 独立计费，按 data.model 计价且不进 turn 桶', async (t) => {
  const root = makeRoot(t)
  writeLog(root, 'proj', 'main', framesOf([
    header('main'),
    /* v4-pro 空闲：miss 4.5 / out 13.5 → 100k*4.5/1e6 + 1000*13.5/1e6 = 0.4635 */
    am(0, OFF1, 1, 1, usage(100_000, 1000), 'deepseek-v4-pro'),
    /* flash 空闲：1.0 + 0.04 = 1.04 */
    summary(1, OFF2, 'deepseek-flash', usage(1_000_000, 10_000)),
  ]))
  const mod = await loadPlugin(root)
  const out = mod.collectUsage()
  assert.equal(out.today.calls, 2)
  assert.equal(out.today.miss, 1_100_000)
  assert.equal(out.today.out, 11_000)
  close(out.today.cost, 0.4635 + 1.04)
  assert.equal(out.turn.turn, 1)
  assert.equal(out.turn.calls, 1)
  close(out.turn.cost, 0.4635)
  assert.equal(mod.usageDiagnostics().compactionCalls, 1)
})

test('assistant/attempt 流内 usage 计费；finish 关闭替换槽，重试后各自计入', async (t) => {
  const root = makeRoot(t)
  writeLog(root, 'proj', 'main', framesOf([
    header('main'),
    { type: 'step/start', seq: 0, time: OFF1 - 1000, data: { turn: 1, step: 1 } },
    attempt(1, OFF1, 1, 1, usage(5000, 500, 10_000), { finish: true }),
    { type: 'llm/retry', seq: 2, time: OFF1 + 1, data: { turn: 1, step: 1, retryId: 'r1' } },
    retryStarted(3, OFF1 + 2, 1, 1),
    am(4, OFF2, 1, 1, usage(6000, 600)),
  ]))
  const mod = await loadPlugin(root)
  const out = mod.collectUsage()
  assert.equal(out.today.calls, 2)
  assert.equal(out.today.hit, 10_000)
  assert.equal(out.today.miss, 11_000)
  assert.equal(out.today.out, 1100)
  /* attempt: 0.0002 + 0.005 + 0.002 = 0.0072；message: 0.006 + 0.0024 = 0.0084 */
  close(out.today.cost, 0.0156)
  assert.equal(mod.usageDiagnostics().attemptCalls, 1)
})

test('llm/retry-started 也能关闭替换槽（attempt 没有 finish chunk）', async (t) => {
  const root = makeRoot(t)
  writeLog(root, 'proj', 'main', framesOf([
    header('main'),
    attempt(1, OFF1, 1, 1, usage(5000, 500)),
    retryStarted(2, OFF1 + 1, 1, 1),
    am(3, OFF2, 1, 1, usage(6000, 600)),
  ]))
  const out = (await loadPlugin(root)).collectUsage()
  assert.equal(out.today.calls, 2)
  assert.equal(out.today.miss, 11_000)
  assert.equal(out.today.out, 1100)
  close(out.today.cost, 0.0154)
})

test('同 (turn, step) 的后续样本替换旧样本，只记差额', async (t) => {
  const root = makeRoot(t)
  writeLog(root, 'proj', 'main', framesOf([
    header('main'),
    attempt(1, OFF1, 1, 1, usage(5000, 500, 10_000)),   // 没有 finish / 重试：替换槽保持打开
    am(2, OFF2, 1, 1, usage(6000, 600, 12_000)),
  ]))
  const out = (await loadPlugin(root)).collectUsage()
  assert.equal(out.today.calls, 1)
  assert.equal(out.today.hit, 12_000)
  assert.equal(out.today.miss, 6000)
  assert.equal(out.today.out, 600)
  /* 0.006 + 0.0024 + 12_000*0.02/1e6 = 0.00864，不是两份相加的 0.01584 */
  close(out.today.cost, 0.00864)
})

test('assistant/message 缺 data.usage 时回退到流里最后一个 usage chunk', async (t) => {
  const root = makeRoot(t)
  writeLog(root, 'proj', 'main', framesOf([
    header('main'),
    { type: 'assistant/message', seq: 0, time: OFF1, data: {
      turn: 2, step: 3,
      message: { source: { kind: 'model', provider: 'deepseek-account', model: 'deepseek-flash' } },
      stream: [
        chunk('usage', { usage: usage(1000, 100) }),
        chunk('usage', { usage: usage(2000, 200, 3000) }),
        chunk('finish', { reason: { kind: 'stop' } }),
      ],
    } },
  ]))
  const out = (await loadPlugin(root)).collectUsage()
  assert.equal(out.today.calls, 1)
  assert.equal(out.today.hit, 3000)
  assert.equal(out.today.miss, 2000)
  assert.equal(out.today.out, 200)
  close(out.today.cost, 0.00286)
})

test('assistant/attempt 用最近的 model/selection 归模型', async (t) => {
  const root = makeRoot(t)
  writeLog(root, 'proj', 'main', framesOf([
    header('main'),
    { type: 'model/selection', seq: 0, time: OFF1 - 1000, data: { provider: 'deepseek-account', model: 'deepseek-v4-pro' } },
    attempt(1, OFF1, 1, 1, usage(1_000_000, 0), { finish: true }),
  ]))
  const out = (await loadPlugin(root)).collectUsage()
  assert.equal(out.today.calls, 1)
  close(out.today.cost, 4.5)                           // v4-pro 空闲 miss 4.5 元/百万
})

test('普通会话的 session/end-seed data={} 不影响计费', async (t) => {
  const root = makeRoot(t)
  writeLog(root, 'proj', 'main', framesOf([
    header('main'),
    endSeed(0, OFF1 - 1000, {}),
    am(1, OFF1, 1, 1, usage(100_000, 1000)),
    endSeed(2, OFF1 + 1000, {}),
    am(3, OFF2, 1, 2, usage(200_000, 2000)),
  ]))
  const out = (await loadPlugin(root)).collectUsage()
  assert.equal(out.today.calls, 2)
  assert.equal(out.today.miss, 300_000)
  assert.equal(out.today.out, 3000)
  close(out.today.cost, 0.312)
})

test('增量读取：seeded 挂起状态跨帧保留，半帧恢复后与全量重解一致', async (t) => {
  const root = makeRoot(t)
  writeLog(root, 'proj', 'parent', framesOf([
    header('parent'),
    am(1, OFF1, 1, 1, usage(1_000_000, 100)),
  ]))
  const seedFrames = framesOf([
    header('child', { isSeeded: true, origin: 'subagent', parentSession: 'parent' }),
    am(1, OFF1, 1, 1, usage(900_000, 90)),             // 继承事件
  ])
  const restFrames = framesOf([
    endSeed(2, OFF1, { inherited: true }),
    am(3, OFF2, 1, 2, usage(400_000, 40)),             // 子会话自有
  ])
  /* 第一帧集只有 header + 继承事件；第二帧只写了半帧（切点还没解析出来） */
  const file = writeLog(root, 'proj', 'child', [...seedFrames, restFrames[0].subarray(0, 5)])
  const mod = await loadPlugin(root)
  let out = mod.collectUsage()
  assert.equal(out.today.calls, 1)                     // 子会话的继承前缀还没过切点：先只算父会话
  assert.equal(out.today.miss, 1_000_000)
  appendFileSync(file, Buffer.concat([restFrames[0].subarray(5), restFrames[1]]))
  out = mod.collectUsage()
  assert.equal(out.today.calls, 2)
  assert.equal(out.today.miss, 1_400_000)
  assert.equal(out.today.out, 140)
  close(out.today.cost, 1.40056)
  /* 同目录换一个新模块实例整份重解，结果必须一致 */
  const fresh = await loadPlugin(root)
  const full = fresh.collectUsage()
  assert.equal(full.today.calls, out.today.calls)
  assert.equal(full.today.hit, out.today.hit)
  assert.equal(full.today.miss, out.today.miss)
  assert.equal(full.today.out, out.today.out)
  assert.equal(full.today.cost, out.today.cost)
})

test('未知模型仍按 Flash 兜底计价，并在诊断里点名', async (t) => {
  const root = makeRoot(t)
  writeLog(root, 'proj', 'main', framesOf([
    header('main'),
    am(0, OFF1, 1, 1, usage(1_000_000, 0), 'kimi-k3.1-pro'),
  ]))
  const mod = await loadPlugin(root)
  const out = mod.collectUsage()
  close(out.today.cost, 1)
  assert.deepEqual(mod.usageDiagnostics().unknownModels, { 'kimi-k3.1-pro': 1 })
})