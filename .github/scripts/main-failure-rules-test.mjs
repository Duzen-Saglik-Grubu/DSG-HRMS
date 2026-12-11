// main kirmizi denetimi kayit kurali (#492). Ilk ornek GERCEK olaydan: 09.12.2026'da main'in
// basi a6ae09b dogrulanmisken 261aef6'nin takili calismalari elle iptal edildi; #483 ve #484
// acilmamaliydi.
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { decide } = require('./main-failure-rules.cjs');

const HEAD = 'a6ae09b0000000000000000000000000000000';
const OLD = '261aef60000000000000000000000000000000';
const success = { status: 'completed', conclusion: 'success' };
const failed = { status: 'completed', conclusion: 'failure' };
const running = { status: 'in_progress', conclusion: null };

const cases = [
  ['09.12: eski commit iptali, bas dogrulanmis -> not (#483, #484)', decide({ head_sha: OLD, conclusion: 'cancelled' }, HEAD, [success]).record, false],
  ['eski commit startup_failure, bas dogrulanmis -> not', decide({ head_sha: OLD, conclusion: 'startup_failure' }, HEAD, [success]).record, false],
  ['eski commit iptali, bas hala calisiyor -> not', decide({ head_sha: OLD, conclusion: 'cancelled' }, HEAD, [running]).record, false],
  ['eski commit iptali, basta calisma yok -> kayit', decide({ head_sha: OLD, conclusion: 'cancelled' }, HEAD, []).record, true],
  ['eski commit iptali, bas dusmus -> kayit', decide({ head_sha: OLD, conclusion: 'cancelled' }, HEAD, [failed]).record, true],
  ['eski commit failure, bas dogrulanmis -> yine kayit', decide({ head_sha: OLD, conclusion: 'failure' }, HEAD, [success]).record, true],
  ['eski commit timed_out, bas dogrulanmis -> yine kayit', decide({ head_sha: OLD, conclusion: 'timed_out' }, HEAD, [success]).record, true],
  ['basin kendi iptali -> kayit', decide({ head_sha: HEAD, conclusion: 'cancelled' }, HEAD, [success]).record, true],
  ['basin kendi failure -> kayit', decide({ head_sha: HEAD, conclusion: 'failure' }, HEAD, []).record, true],
  ['basta bir deneme dustu biri gecti -> not', decide({ head_sha: OLD, conclusion: 'cancelled' }, HEAD, [failed, success]).record, false],
];

let failedCount = 0;
for (const [name, got, want] of cases) {
  const ok = got === want;
  console.log(`${ok ? '✓' : '✗'} ${name}`);
  if (!ok) failedCount++;
}
const reason = decide({ head_sha: OLD, conclusion: 'cancelled' }, HEAD, [success]).reason;
const reasonOk = reason.includes('a6ae09b') && reason.includes('doğrulandı');
console.log(`${reasonOk ? '✓' : '✗'} not gerekcesi basin kisa SHA'sini yazar`);
if (!reasonOk) failedCount++;
process.exit(failedCount ? 1 : 0);
