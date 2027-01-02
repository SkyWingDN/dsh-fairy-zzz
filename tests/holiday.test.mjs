import { test, after } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

/* 峰谷 / 法定节假日回归测试（v2.3.1）。
   导入前把 DSH_HOME 指到空临时目录：不读 ~/.dsh 的真实日志，也不让 index.js 顶层碰真实环境。 */
const DSH_HOME = mkdtempSync(join(tmpdir(), 'fairy-holiday-test-'))
const beforeImport = readdirSync(DSH_HOME)
process.env.DSH_HOME = DSH_HOME
const mod = await import(new URL('../index.js', import.meta.url).href + '?holiday-test')
const { isPeakAt, nextPeakFlip, peakState, HOLIDAY_RANGES, usageDiagnostics } = mod
after(() => rmSync(DSH_HOME, { recursive: true, force: true }))

/* 北京时间（+08:00，无夏令时）的整点时间戳 */
const at = (date, hh, mm = 0, ss = 0) =>
  Date.parse(date + 'T' + String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0') + '+08:00')
const DAY_MS = 86_400_000
const MIN_MS = 60_000

/* 官方规则（用户附截图 / https://api-docs.deepseek.com/zh-cn/quick_start/pricing）：
   北京时间周一至周五（不含中国法定节假日）09:00–12:00、14:00–18:00 为高峰，其余时段含周末、
   法定节假日全天空闲；空闲价是高峰价的一半。 */

/* 2027 年放假日期，逐字对照国办发明电〔2026〕10 号（2026-11-05）：
   元旦 1/1–1/3；春节 2/5–2/13；清明 4/3–4/5；劳动节 5/1–5/5；端午 6/9；中秋 9/15；国庆 10/1–10/7。
   调休上班日 1/31、2/14、5/8、9/26、10/9 全部落在周末，不进表。 */
const OFFICIAL_2027 = [
  ['2027-01-01', '2027-01-03'],
  ['2027-02-05', '2027-02-13'],
  ['2027-04-03', '2027-04-05'],
  ['2027-05-01', '2027-05-05'],
  ['2027-06-09', '2027-06-09'],
  ['2027-09-15', '2027-09-15'],
  ['2027-10-01', '2027-10-07'],
]
const OFFICIAL_2026 = [
  ['2026-01-01', '2026-01-03'],
  ['2026-02-15', '2026-02-23'],
  ['2026-04-04', '2026-04-06'],
  ['2026-05-01', '2026-05-05'],
  ['2026-06-19', '2026-06-21'],
  ['2026-09-25', '2026-09-27'],
  ['2026-10-01', '2026-10-07'],
]

const datesBetween = (from, to) => {
  const out = []
  for (let t = Date.parse(from + 'T00:00:00Z'); t <= Date.parse(to + 'T00:00:00Z'); t += DAY_MS) {
    out.push(new Date(t).toISOString().slice(0, 10))
  }
  return out
}
const beijingWeekday = (date) => new Date(date + 'T00:00:00Z').getUTCDay() // 日期本身与北京时间自然日对齐
const isWeekend = (date) => beijingWeekday(date) === 0 || beijingWeekday(date) === 6
const eachMinute = (fromDate, toDate, fn) => {
  for (let t = at(fromDate, 0, 0); t < at(toDate, 0, 0) + DAY_MS; t += MIN_MS) fn(t)
}

test('节假日表包含国办发明电〔2026〕10 号的 2027 年全部放假日期，2026 年表保持原样', () => {
  assert.deepEqual(HOLIDAY_RANGES.slice(0, 7), OFFICIAL_2026)
  assert.deepEqual(HOLIDAY_RANGES.filter(([from]) => from.startsWith('2027')), OFFICIAL_2027)
  assert.equal(HOLIDAY_RANGES.length, 14)
})

test('用户报告的今天：北京时间 2027-01-01（周五）元旦全天 off-peak，10:00 / 15:00 / 16:04 都是五倍电费', () => {
  assert.equal(beijingWeekday('2027-01-01'), 5) // 周五：旧表缺 2027 时会被当工作日高峰
  eachMinute('2027-01-01', '2027-01-01', (t) => {
    assert.equal(isPeakAt(t), false, new Date(t + 8 * 3600_000).toISOString() + ' 应为空闲')
  })
  for (const [hh, mm] of [[10, 0], [15, 0], [16, 4]]) {
    const p = peakState(new Date(at('2027-01-01', hh, mm)))
    assert.equal(p.offPeak, true)
    assert.equal(p.label, '五倍电费')
    assert.equal(p.nextClock, '09:00')
    assert.equal(p.nextAt, at('2027-01-04', 9, 0)) // 下一个工作日周一 09:00
    assert.ok(p.next.endsWith('后转十倍电费'), p.next)
  }
  const p10 = peakState(new Date(at('2027-01-01', 10, 0)))
  assert.equal(p10.remainMs, at('2027-01-04', 9, 0) - at('2027-01-01', 10, 0))
  assert.equal(p10.next, '71 小时后转十倍电费')
  assert.ok(p10.window.includes('法定节假日除外'), p10.window)
  assert.equal(p10.window, '工作日（法定节假日除外）09–12、14–18 十倍电费，其余时段五倍电费')
})

test('2027 年每个法定节假日区间全天（逐分钟）均为 off-peak；区间内落在工作日的日期 10:00 / 15:00 也除外', () => {
  let weekdayHolidayDates = 0
  for (const [from, to] of OFFICIAL_2027) {
    const dates = datesBetween(from, to)
    const weekdays = dates.filter((d) => !isWeekend(d))
    assert.ok(weekdays.length >= 1, from + '..' + to + ' 应至少含一个工作日放假日期')
    for (const date of weekdays) {
      weekdayHolidayDates += 1
      assert.equal(isPeakAt(at(date, 10, 0)), false, date + ' 10:00')
      assert.equal(isPeakAt(at(date, 15, 0)), false, date + ' 15:00')
    }
    eachMinute(from, to, (t) => assert.equal(isPeakAt(t), false, new Date(t + 8 * 3600_000).toISOString()))
  }
  /* 18 个工作日放假日期：元旦 1、春节 6、清明 1、劳动节 3、端午 1、中秋 1、国庆 5 */
  assert.equal(weekdayHolidayDates, 18)
})

test('2027 调休上班的周末仍为空闲（周末规则优先）；假期首尾相邻的工作日恢复高峰', () => {
  const makeUpWorkdays = ['2027-01-31', '2027-02-14', '2027-05-08', '2027-09-26', '2027-10-09']
  for (const date of makeUpWorkdays) {
    assert.ok(isWeekend(date), date + ' 应为周末（调休上班日）')
    eachMinute(date, date, (t) => assert.equal(isPeakAt(t), false, date + ' ' + new Date(t + 8 * 3600_000).toISOString()))
    assert.equal(isPeakAt(at(date, 10, 0)), false, date + ' 10:00 不因调休上班改判高峰')
    assert.equal(isPeakAt(at(date, 15, 0)), false, date + ' 15:00 不因调休上班改判高峰')
  }
  /* 非节假日普通周末全天空闲 */
  for (const date of ['2027-01-09', '2027-01-10', '2027-03-06', '2027-03-07']) {
    assert.ok(isWeekend(date))
    eachMinute(date, date, (t) => assert.equal(isPeakAt(t), false, date))
  }
  /* 放假结束后的第一个工作日恢复高峰 */
  for (const date of ['2027-01-04', '2027-02-15', '2027-04-06', '2027-05-06', '2027-06-10', '2027-09-16', '2027-10-08']) {
    assert.equal(isWeekend(date), false, date)
    assert.equal(isPeakAt(at(date, 10, 0)), true, date + ' 10:00 应恢复高峰')
    assert.equal(isPeakAt(at(date, 15, 0)), true, date + ' 15:00 应恢复高峰')
  }
})

test('2027 普通工作日 2027-01-04（周一）峰段边界：09:00 含、12:00 不含、14:00 含、18:00 不含', () => {
  const d = '2027-01-04'
  assert.equal(isPeakAt(at(d, 10, 0)), true)
  assert.equal(isPeakAt(at(d, 15, 0)), true)
  assert.equal(isPeakAt(at(d, 8, 59, 59)), false)
  assert.equal(isPeakAt(at(d, 9, 0, 0)), true)
  assert.equal(isPeakAt(at(d, 9, 0, 1)), true)
  assert.equal(isPeakAt(at(d, 11, 59, 59)), true)
  assert.equal(isPeakAt(at(d, 12, 0, 0)), false)
  assert.equal(isPeakAt(at(d, 13, 59, 59)), false)
  assert.equal(isPeakAt(at(d, 14, 0, 0)), true)
  assert.equal(isPeakAt(at(d, 17, 59, 59)), true)
  assert.equal(isPeakAt(at(d, 18, 0, 0)), false)
  assert.equal(isPeakAt(at(d, 23, 59, 59)), false)
  assert.equal(nextPeakFlip(at(d, 9, 0, 0)), at(d, 12, 0, 0))
  assert.equal(nextPeakFlip(at(d, 10, 0, 0)), at(d, 12, 0, 0))
  assert.equal(nextPeakFlip(at(d, 12, 0, 0)), at(d, 14, 0, 0))
  assert.equal(nextPeakFlip(at(d, 14, 0, 0)), at(d, 18, 0, 0))
  assert.equal(nextPeakFlip(at(d, 18, 0, 0)), at('2027-01-05', 9, 0, 0))
  assert.equal(nextPeakFlip(at(d, 8, 59, 30)), at(d, 9, 0, 0)) // 整分翻价点不晚一分钟
  const p = peakState(new Date(at(d, 10, 0)))
  assert.equal(p.offPeak, false)
  assert.equal(p.label, '十倍电费')
  assert.equal(p.nextClock, '12:00')
  assert.equal(p.next, '2 小时后转五倍电费')
})

test('2026 旧规则不回归：元旦 / 国庆低峰、普通工作日高峰', () => {
  for (const date of ['2026-01-01', '2026-10-01']) {
    eachMinute(date, date, (t) => assert.equal(isPeakAt(t), false, date + ' ' + new Date(t + 8 * 3600_000).toISOString()))
    assert.equal(isPeakAt(at(date, 10, 0)), false)
    assert.equal(isPeakAt(at(date, 15, 0)), false)
  }
  assert.equal(beijingWeekday('2026-01-01'), 4) // 周四
  assert.equal(beijingWeekday('2026-10-01'), 4) // 周四
  /* 2026 春节：2/15（周日）至 2/23（周一）全天低峰，2/24（周二）恢复高峰 */
  for (const date of ['2026-02-15', '2026-02-16', '2026-02-23']) {
    assert.equal(isPeakAt(at(date, 10, 0)), false, date)
  }
  assert.equal(isPeakAt(at('2026-02-24', 10, 0)), true)
  /* 普通工作日：2026-01-05（周一） */
  assert.equal(isPeakAt(at('2026-01-05', 10, 0)), true)
  assert.equal(isPeakAt(at('2026-01-05', 15, 0)), true)
  assert.equal(isPeakAt(at('2026-01-05', 9, 0, 0)), true)
  assert.equal(isPeakAt(at('2026-01-05', 12, 0, 0)), false)
  assert.equal(isPeakAt(at('2026-01-05', 14, 0, 0)), true)
  assert.equal(isPeakAt(at('2026-01-05', 18, 0, 0)), false)
  /* 普通周末全天空闲 */
  eachMinute('2026-01-10', '2026-01-10', (t) => assert.equal(isPeakAt(t), false))
})

test('长假期间 nextPeakFlip 指向节后第一个工作日 09:00，不在 7 天上限处误报（2026/2027 春节、2027 国庆）', () => {
  /* 2026 春节：最后一个工作日 2/13（周五）18:00 之后 → 2/24（周二）09:00，间隔 10 天 15 小时 > 旧上限 7 天 */
  const cny2026 = at('2026-02-24', 9, 0)
  for (const t of [
    at('2026-02-13', 18, 0), at('2026-02-13', 18, 0, 1), at('2026-02-13', 18, 30),
    at('2026-02-14', 10, 0), at('2026-02-15', 10, 0), at('2026-02-20', 18, 30),
    at('2026-02-23', 10, 0), at('2026-02-24', 8, 59, 0), at('2026-02-24', 8, 59, 59),
  ]) {
    assert.equal(nextPeakFlip(t), cny2026, new Date(t + 8 * 3600_000).toISOString())
  }
  assert.equal(nextPeakFlip(cny2026), at('2026-02-24', 12, 0))
  const mid = peakState(new Date(at('2026-02-20', 18, 30)))
  assert.equal(mid.offPeak, true)
  assert.equal(mid.nextClock, '09:00')
  assert.equal(mid.nextAt, cny2026)
  assert.equal(mid.remainMs, cny2026 - at('2026-02-20', 18, 30))

  /* 2027 春节：2/4（周四）18:00 之后 → 2/15（周一）09:00（2/14 周日调休上班仍是周末空闲） */
  const cny2027 = at('2027-02-15', 9, 0)
  for (const t of [
    at('2027-02-04', 18, 0), at('2027-02-04', 18, 30), at('2027-02-08', 10, 0),
    at('2027-02-13', 10, 0), at('2027-02-14', 10, 0), at('2027-02-15', 8, 59, 59),
  ]) {
    assert.equal(nextPeakFlip(t), cny2027, new Date(t + 8 * 3600_000).toISOString())
  }
  assert.equal(nextPeakFlip(cny2027), at('2027-02-15', 12, 0))

  /* 2027 国庆：9/30（周四）18:00 之后 → 10/8（周五）09:00，间隔 7 天 15 小时 > 旧上限 7 天 */
  const nd2027 = at('2027-10-08', 9, 0)
  for (const t of [at('2027-09-30', 18, 0), at('2027-09-30', 18, 30), at('2027-10-04', 10, 0), at('2027-10-07', 17, 0)]) {
    assert.equal(nextPeakFlip(t), nd2027, new Date(t + 8 * 3600_000).toISOString())
  }
  assert.equal(nextPeakFlip(nd2027), at('2027-10-08', 12, 0))
})

test('元旦假期内 nextPeakFlip 稳定指向周一 09:00，不会 1 分钟内来回跳', () => {
  const expected = at('2027-01-04', 9, 0)
  for (let t = at('2027-01-01', 0, 0); t < at('2027-01-03', 0, 0) + DAY_MS; t += 15 * MIN_MS) {
    assert.equal(isPeakAt(t), false)
    assert.equal(nextPeakFlip(t), expected, new Date(t + 8 * 3600_000).toISOString())
    const p = peakState(new Date(t))
    assert.equal(p.offPeak, true)
    assert.equal(p.nextAt, expected)
    assert.ok(p.remainMs > 0)
    assert.equal(p.nextClock, '09:00')
  }
  /* 跨入周一 09:00 那一刻才翻转 */
  assert.equal(isPeakAt(expected - MIN_MS), false)
  assert.equal(isPeakAt(expected), true)
  assert.equal(peakState(new Date(expected)).offPeak, false)
})

test('诊断字段：holidayYears / holidayTableCoversCurrentYear 只增不改，导入 index.js 无顶层副作用', () => {
  assert.deepEqual(readdirSync(DSH_HOME), beforeImport) // 顶层没有写文件 / 建缓存
  const diag = usageDiagnostics()
  assert.deepEqual(diag.holidayYears, ['2026', '2027'])
  const bjYear = new Date(Date.now() + 8 * 3600_000).toISOString().slice(0, 4)
  assert.equal(diag.holidayTableCoversCurrentYear, diag.holidayYears.includes(bjYear))
  assert.equal(diag.holidayTableCoversCurrentYear, bjYear === '2026' || bjYear === '2027')
  /* 既有字段语义不变 */
  assert.equal(diag.root, join(DSH_HOME, 'sessions'))
  assert.equal(typeof diag.zstd, 'boolean')
  assert.equal(typeof diag.cached, 'number')
  assert.equal(typeof diag.files, 'number')
  assert.equal(typeof diag.recent, 'number')
  assert.equal(typeof diag.ms, 'number')
  assert.equal(typeof diag.at, 'number')
  assert.equal(typeof diag.seededSessions, 'number')
  assert.equal(typeof diag.skippedInherited, 'number')
  assert.equal(typeof diag.compactionCalls, 'number')
  assert.equal(typeof diag.attemptCalls, 'number')
  assert.equal(typeof diag.unknownModels, 'object')
})