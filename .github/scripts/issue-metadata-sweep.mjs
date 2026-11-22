#!/usr/bin/env node
// Issue etiket ve milestone taramasi (K-47; CONTRIBUTING §10; #465).
//
// Her issue bir "tur:" ve bir "surec:" etiketi tasir ve bir milestone'a baglidir. Kural
// issue-labels.cjs'tedir (metadataProblems). Bu betik "main saglik taramasi" ile zamanlanmis
// calisir: bir gunden eski acik issue'larda eksik varsa issue'ya BIR KEZ not yazar (yorumdaki
// isaretle anlasilir). PR'lari engellemez; kapatilan issue'nun milestone'u PR denetiminde
// ayrica denetlenir (#438).
//
// Kullanim (depo kokunde, gh CLI oturumu acik):
//   node .github/scripts/issue-metadata-sweep.mjs [--dry-run]
// --dry-run: yorum yazmaz, yalnizca bulunanlari listeler.

import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { metadataProblems, metadataNote, METADATA_MARKER, METADATA_GRACE_MS } = require('./issue-labels.cjs');

const DRY_RUN = process.argv.includes('--dry-run');
const gh = (args) => execFileSync('gh', args, { encoding: 'utf8' });

const issues = JSON.parse(gh(['issue', 'list', '--state', 'open', '--limit', '500', '--json', 'number,labels,milestone,createdAt']));
// Once denetimin kendisi: eksik etiketli ve milestone'suz ornek yakalanmali, tam ornek gecmeli.
const probeMissing = metadataProblems({ labels: ['modul:genel'], milestone: null });
const probeFull = metadataProblems({ labels: ['tur:hata', 'surec:TEC.13'], milestone: { title: 'SK' } });
if (probeMissing.length !== 3 || probeFull.length !== 0) {
  console.error('Issue etiket kurali kendi sinamasini gecemedi.');
  process.exit(1);
}

const now = Date.now();
let written = 0;
let found = 0;
for (const issue of issues) {
  if (now - Date.parse(issue.createdAt) < METADATA_GRACE_MS) continue;
  const problems = metadataProblems({ labels: issue.labels.map((l) => l.name), milestone: issue.milestone });
  if (!problems.length) continue;
  found++;
  console.log(`#${issue.number}: eksik ${problems.join(', ')}`);
  if (DRY_RUN) continue;
  const comments = JSON.parse(gh(['issue', 'view', String(issue.number), '--json', 'comments'])).comments;
  if (comments.some((c) => (c.body || '').includes(METADATA_MARKER))) continue;
  gh(['issue', 'comment', String(issue.number), '--body', metadataNote(problems)]);
  written++;
}
console.log(`${issues.length} acik issue tarandi; ${found} issue'da eksik, ${written} yeni not yazildi${DRY_RUN ? ' (deneme)' : ''}.`);
