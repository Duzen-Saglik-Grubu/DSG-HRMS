// "main kirmizi denetimi"nin kayit kurali (TEC.13, #492).
//
// 09.12.2026'da main'in basi (a6ae09b) dogrulanmisken eski bir commit'in (261aef6)
// takili calismalari elle iptal edildi. Denetim commit'e bakmadan her "cancelled"
// sonucunu kirmizi saydi ve iki kayit acti (#483, #484). Oysa eski commit'in
// tamamlanamamasi, baslangictaki commit dogrulanmissa main'i dogrulanmamis birakmaz.
//
// Kural:
//   - Calisma main'in basina aitse her basarisiz sonuc kayda gecer.
//   - "failure" ve "timed_out" eski commit'te de kayda gecer: is gercekten dustu.
//   - Eski commit'in "cancelled" veya "startup_failure" sonucu, ayni is akisi main'in
//     basinda basariyla bitmisse ya da hala suruyorsa kayit yerine not olur. Suren
//     calismanin sonucu bittiginde ayrica denetlenir; hic calismazsa saglik taramasi
//     (main-health-sweep.mjs) yakalar.
//   - Basin bu is akisinda calismasi yoksa veya basarisizsa eski sonuc kayda gecer.

const SUPERSEDABLE = new Set(['cancelled', 'startup_failure']);

/**
 * @param {{ head_sha: string, conclusion: string }} run biten calisma
 * @param {string} headSha main'in su anki basi
 * @param {{ status: string, conclusion: string | null }[]} headRuns ayni is akisinin baştaki calismalari
 * @returns {{ record: boolean, reason: string }}
 */
function decide(run, headSha, headRuns) {
  if (run.head_sha === headSha) return { record: true, reason: 'main\'in başı' };
  if (!SUPERSEDABLE.has(run.conclusion)) return { record: true, reason: `eski commit, sonuç ${run.conclusion}` };
  if (headRuns.some((r) => r.conclusion === 'success')) {
    return { record: false, reason: `eski commit; main'in başı ${headSha.substring(0, 7)} bu iş akışında doğrulandı` };
  }
  if (headRuns.some((r) => r.status !== 'completed')) {
    return { record: false, reason: `eski commit; main'in başı ${headSha.substring(0, 7)} bu iş akışında hâlâ çalışıyor, sonucu ayrıca denetlenir` };
  }
  return { record: true, reason: `eski commit ve main'in başı ${headSha.substring(0, 7)} bu iş akışında doğrulanmadı` };
}

module.exports = { decide };
