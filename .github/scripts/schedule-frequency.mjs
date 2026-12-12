#!/usr/bin/env node
// Zamanlanmis is akisinin fiili calisma sikligi (TEC.13, #492).
//
// GitHub zamanlanmis (schedule) is akislarini yogunlukta geciktirir veya hic calistirmaz.
// 09.12.2026 denetiminde "6 saatte bir" taramanin planin yaklasik %47'si kadar calistigi
// bulundu (C-06). Bu betik bir is akisinin zamanlanmis calismalarini ceker; plan
// araligina gore kac calisma beklendigini, kacinin gerceklestigini, en uzun arayi ve
// gecikmeleri yazar. Yalnizca okur; GitHub'a yazmaz.
//
// Kullanim (depo kokunde, gh CLI oturumu acik):
//   node .github/scripts/schedule-frequency.mjs [--workflow=main-health-sweep.yml]
//        [--hours=6] [--since=<ISO>] [--until=<ISO>]
//   node .github/scripts/schedule-frequency.mjs --self-test

import { execFileSync } from 'node:child_process';

const HOUR = 3600000;

/**
 * Calisma zamanlarindan siklik ozeti cikarir.
 * @param {number[]} times zamanlanmis calismalarin baslangici (ms)
 * @param {number} periodHours plan araligi (saat)
 * @param {number} since pencere basi (ms)
 * @param {number} until pencere sonu (ms)
 */
export function frequency(times, periodHours, since, until) {
  const t = times.filter((x) => x >= since && x <= until).sort((a, b) => a - b);
  const spanHours = (until - since) / HOUR;
  const expected = Math.floor(spanHours / periodHours);
  const edges = [since, ...t, until];
  let maxGap = 0;
  for (let i = 1; i < edges.length; i++) maxGap = Math.max(maxGap, (edges[i] - edges[i - 1]) / HOUR);
  // Plan araligi kadar pencerelerden kacinda en az bir calisma var?
  let covered = 0;
  for (let w = 0; w < expected; w++) {
    const a = since + w * periodHours * HOUR;
    const b = a + periodHours * HOUR;
    if (t.some((x) => x >= a && x < b)) covered++;
  }
  return {
    spanHours: Math.round(spanHours * 10) / 10,
    expected,
    actual: t.length,
    ratio: expected ? Math.round((t.length / expected) * 100) : 0,
    coveredWindows: covered,
    maxGapHours: Math.round(maxGap * 10) / 10,
  };
}

function selfTest() {
  const s = Date.parse('2026-12-01T00:00:00Z');
  const checks = [];
  const ok = (name, cond) => checks.push([name, cond]);
  const full = frequency([1, 7, 13, 19].map((h) => s + h * HOUR), 6, s, s + 24 * HOUR);
  ok('tam calisma: 4/4, %100', full.expected === 4 && full.actual === 4 && full.ratio === 100);
  ok('tam calisma: en uzun ara 6 sa', full.maxGapHours === 6);
  ok('tam calisma: 4 pencere dolu', full.coveredWindows === 4);
  const half = frequency([1, 19].map((h) => s + h * HOUR), 6, s, s + 24 * HOUR);
  ok('yarim: %50', half.ratio === 50 && half.coveredWindows === 2);
  ok('yarim: en uzun ara 18 sa', half.maxGapHours === 18);
  const none = frequency([], 6, s, s + 24 * HOUR);
  ok('hic yok: ara pencerenin tamami', none.actual === 0 && none.maxGapHours === 24);
  const outside = frequency([s - HOUR, s + 30 * HOUR], 6, s, s + 24 * HOUR);
  ok('pencere disi sayilmaz', outside.actual === 0);
  let failed = 0;
  for (const [name, cond] of checks) {
    console.log(`${cond ? '✓' : '✗'} ${name}`);
    if (!cond) failed++;
  }
  process.exit(failed ? 1 : 0);
}

const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.split('=').slice(1).join('=');

if (process.argv.includes('--self-test')) selfTest();
else {
  const wf = arg('workflow') ?? 'main-health-sweep.yml';
  const hours = Number(arg('hours') ?? 6);
  const out = execFileSync('gh', ['api', '--paginate',
    `repos/{owner}/{repo}/actions/workflows/${wf}/runs?event=schedule&per_page=100`,
    '-q', '.workflow_runs[].created_at'], { encoding: 'utf8' });
  const times = out.split('\n').filter(Boolean).map(Date.parse);
  const since = arg('since') ? Date.parse(arg('since')) : Math.min(...times);
  const until = arg('until') ? Date.parse(arg('until')) : Date.now();
  const f = frequency(times, hours, since, until);
  console.log(`${wf}: ${new Date(since).toISOString()} .. ${new Date(until).toISOString()} (${f.spanHours} sa)`);
  console.log(`Plan ${hours} saatte bir: beklenen ${f.expected}, gerceklesen ${f.actual} (%${f.ratio}); `
    + `calisma olan pencere ${f.coveredWindows}/${f.expected}; en uzun ara ${f.maxGapHours} sa`);
}
