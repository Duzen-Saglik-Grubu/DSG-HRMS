# 33061 T1 Modül Sonu Süreç Denetimi — Bulgular B (MAN.8, TEC.2, TEC.3, TEC.5, TEC.7)

**Değerlendirme tarihi:** 2026-12-09
**Son güncelleme:** 2026-12-09
**Dönem:** 2026-11-12 (T1 geliştirme sonu denetimi; `main` @ `388da21`, PR #384) … 2026-12-09 (`main` @ `a6ae09b`, PR #482). Bu dönemde 12.11 denetiminin düzeltici işleri (#386–#395), dört değişiklik talebi (#415, #424, #425, #432; `KR-146`…`KR-148`), Bilgi İşlem provası öncesi plan–kod–gereksinim karşılaştırması (#419, #420), kural denetim envanteri (#72) ve ondan doğan denetimler (#463, #464, #465), npm güvenlik işleri (#434, #443, #473), kabul adayı `v0.3.0-rc.1` (`42d62bf`, 18.11) ve T1 kabulü (08.12, `KR-153`; `v0.3.0` aynı commit'te) yer aldı.
**Dayanak:** TS ISO/IEC TS 33061 Madde 5 (çıktılar ve BP'ler) · TS ISO/IEC 33020 Madde 5.2.4 (PA 2.1 a–g, PA 2.2 a–e) · Ölçek N/P/L/F, L−/L+ ve P−/P+ (`00-OLGUNLUK-SEVIYESI-KRITERLERI.md`)
**Yöntem:** Salt okuma. Depo (`dokuman/485-t1-modul-sonu`, temiz); `git log 388da21..a6ae09b` (48 commit = 48 PR, #396–#482); `gh pr view` ile 48 PR'ın gövdesi, yorumları, dosya listesi ve birleştirme zamanı; `gh issue view` ve `gh api` (yorum düzenleme zamanları dâhil) ile dört değişiklik talebi, #386–#395 ve dönemde açılan 19 `tur:hata` kaydı; `gh run list` ile `main` ve 48 PR dalındaki `ci.yml` çalışmaları. Sayımlar `.github/scripts/pr-rules.cjs` ve `change-request-rules.cjs`'in kendi işlevleriyle (boyut, şablon, inceleme notu, yerel deneme, onay rolü) yeniden hesaplandı. `node .github/scripts/requirement-traceability-check.mjs` ve `doc-consistency-check.mjs` 09.12.2026'da çalıştırıldı: ikisi de ✓. Kanıt yalnızca fiilen varsa sayıldı; "planlandı" kanıt sayılmadı. **Bu denetimin PR'ında üretilen belgeler (ana rapor, ekler, durum raporu) kanıt sayılmadı.**
**Bağımsızlık:** Bu bir öz değerlendirme destek çalışmasıdır; 33020 anlamında bağımsız değerlendirme değildir. Ek, değerlendirilen PR'ların çoğunu yazan geliştirme yardımcısının (Claude) ayrı bir alt ajanı tarafından hazırlandı. Dereceler teşhistir.
**Bulgu numaraları:** Bu ekte B-01…B-15. 12.11 Ek B'nin numaraları (MAN.8-12…, TEC.2-7… vb.) yalnızca etkinlik tablolarında anılır.

---

## 0. Özet tablo

| Süreç | PA 1.1 | PA 2.1 | PA 2.2 | Seviye | 12.11 durumu | Ana engel |
|---|---|---|---|---|---|---|
| MAN.8 Kalite güvence | **L+** | **L+** | **L+** | 1 | L+ / L+ / L | Onaydaki `İncelenen:` satırı 46/46 PR'da aynı kalıp metin; incelemeye bırakılan K-38 en az üç kez ihlal edildi; K1–K6 dönem içinde yine ölçülmedi |
| TEC.2 Paydaş gereksinimleri | **F** | **L+** | **L+** | **2 (teşhis)** | L+ / L / L+ | İK imzalı kabul formunda T-10 satırı #425 öncesi anlamı taşıyor; İK onaylarının tamamı Bilgi İşlem üzerinden iletiliyor |
| TEC.3 Sistem/yazılım gereksinimleri | **F** | **L+** | **L+** | **2 (teşhis)** | L+ / L+ / L+ | SYG-PERS'e kabulde baseline yazılmadı (T3'ün tekrarı); başlık "Kaynak" satırı yine bayat |
| TEC.5 Tasarım tanımlama | **L+** | **L+** | **L** | 1 | L+ / L / L− | `KR-147`/`KR-148` için `KR-099` sınıflandırması yok; karar defterinde KR-146 ve KR-147'nin durumları yer değiştirmiş |
| TEC.7 Gerçekleştirme | **L+** | **L+** | **L** | 1 | L+ / L / L | İki hata, önceki "yalnızca bu ekran" düzeltmelerinin tekrarı (#357→#419, #373→#469); inceleme kaydı kalıplaştı |

**İlk kez Seviye 2 eşiğini geçen süreçler var: TEC.2 ve TEC.3.** Bu teşhis dar bir kanıt tabanına (dört haftalık dönem, dört değişiklik talebi, bir kabul) dayanır ve öz değerlendirmedir. Ana rapor teyit etmeden "Seviye 2" olarak duyurulmamalıdır. Koşulu: B-04 ıslak imzadan önce, B-07 T2'nin ilk PR'ından önce düzelir.

**İlerlemenin kaynağı.** 12.11 iş planının bu beş sürece düşen işleri (#387, #389, #390, #392, #395) 1,5–2,5 günde tamamlandı. Hepsi bir CI denetimi ya da mimari testiyle sonuçlandı ve dönemin geri kalanında **tuttu**:
- 48/48 PR'da tamamlanma tanımı tam (şablonun o günkü 26 veya 27 maddesi), yedi başlık var, üstü çizili 825 maddenin 825'i gerekçeli.
- 3/3 paydaş gereksinimi değişikliğinde İK onayı uygulama PR'ı açılmadan önce kayıtlı (CI artık rolü denetliyor).
- ADR dizini, başlık karar listeleri, SYG §2.2/§2.5 yolları ve PG §2 sayımı CI'da; değişiklik taleplerinden doğan üç ADR revizyonunun üçü dizine aynı PR'da işlendi.
- Geri yön kapsamı izin (20/20) ve uç noktaya (75/75) genişledi.

**Neden üç süreç hâlâ Seviye 1?** 12.11'in teşhisi ("denetimler sözcük arıyor, amacı değil") kısmen sürüyor. Yeni denetimlerin bir kısmı yine biçime bakıyor:
- İnceleme notu denetimi `İncelenen:` satırını arıyor. Satır 46 PR'da aynı. 35'inde arka uç değişikliği yokken "arka uç ve testler satır satır" diyor (B-01).
- `KR-099` denetimi karar defterinde "bu kararla revize edildi" ifadesini arıyor. `KR-148` bir ADR kararını tersine çevirdi, ama bu ifadeyi kullanmadığı için denetim tetiklenmedi (B-10).
- CI'ın görmediği kopyalar yine kaydı: karar defterinin durum sütunu (B-11), SYG başlığı (B-08), İK'nın imzaladığı form (B-04).

---

## 1. PR disiplini, değişiklik talepleri ve hata kayıtları (istenen özel kontrol)

### 1.1 PR disiplini — 48 PR'ın tamamı (#396–#482)

| Kural | Sonuç | Yöntem |
|---|---|---|
| Tamamlanma tanımı maddeleri korunmuş | **48/48**. #396–#411 (11 PR) 26 madde, #412'den sonra (37 PR) 27 madde; şablon #412 ile 27'ye çıktı. Toplam 1.285 madde: 460 işaretli, 825 üstü çizili; işaretsiz ve çizilmemiş madde **0**; gerekçesiz çizili madde **0** | Gövdedeki `- [ ]`/`- [x]` satırları; çok satırlı madde birleştirilerek |
| Şablon başlıkları (7) | **48/48** | Başlık araması; `templateProblems` (#396–#411'deki tek uyarı, sonradan eklenen 27. maddedir) |
| Atlanamaz iki madde | **48/48** | `missingMandatoryDod` |
| Etiket (`tur:` + `surec:`) ve milestone | **48/48** | `gh pr view --json labels,milestone` |
| Onay yorumu birleştirmeden önce (`KR-096`) | **48/48**. Onay ile birleştirme arası medyan **38 sn** (27–922 sn). Birleştirmeden sonra düzenlenen onay yorumu **0** | Yorum `createdAt`/`updated_at` ↔ `mergedAt` |
| Onayda `İncelenen:` satırı | **46/46** (kural #401'den beri; #396, #400 kuraldan önce). 46'sının **46'sı aynı metin**: "arka uç ve testler satır satır; belgeler ve üretilen tipler örneklemeyle". Arka uç değişikliği olan PR: 11; yalnızca belge PR'ı: 9 (B-01) | `hasReviewNote`; dosya listesi |
| PR boyutu (üretilenler hariç) | Medyan **224**; ≤ 400: **34/48 (%71)** (12.11: 49/89, %55). > 1.500: **1** (#396, 1.610; denetim PR'ı, kendi paragrafında gerekçeli). #427: 1.491, sınırın 9 satır altı (B-15) | `reviewableLines` |
| Ekran değişikliğinde yerel deneme (27. madde) | Ön yüz kaynağı değişen **4/4** PR'da işaretli (#421, #427, #429, #470) | `changesScreens`, `localTrialMissing` |
| K4 — PR dalında ilk `ci.yml` ilk denemede başarılı | **40/48 (%83,3)** | `gh run list --workflow ci.yml --branch <dal>` |
| K5 (a) — kırmızıyla veya CI bitmeden birleştirme | **0** | Birleştirmeden önceki son çalışma |

### 1.2 Değişiklik talepleri (#387'nin etkinliği)

| Talep | Değişen | Gereken rol | Onay satırı | Uygulama PR'ı açıldı | Birleşti | Değerlendirme |
|---|---|---|---|---|---|---|
| #415 | SYG-PERS-011, SYG-KMLK-012 (metin koda göre; PG-PERS-08 karşılanmaya devam) | Bilgi İşlem | Issue gövdesinde, 15.11 12:36 | #416, 12:39 | 13:09 | ✔ SYG; A = Bilgi İşlem |
| #424 | PG-PERS-09 (elle sicil sırası; `KR-146`) | **İK** (PG ve İK kararı `KR-130`) | 16.11 09:23 — İK — sözlü | #427, 10:54 | 15:50 | ✔ |
| #425 | PG-PERS-12 (tarihçe işe girişten; `KR-147`) | **İK** | 16.11 09:23 — İK; **kapsam değişikliği** onayı 10:26'daki yoruma 14:28'de düzenlemeyle eklendi | #429, 16:27 | 19:58 | ✔ zaman uygun; ⚠ onay düzenlemeyle eklendi (B-05) |
| #432 | PG-PERS-12 (tamamen LOGO geçmişi; `KR-148`) | **İK** | 17.11 16:00 — İK — sözlü | #433, 16:24 | 19:54 | ✔ |

**Sonuç:**
- Dört talebin dördünde onay, uygulama PR'ı **açılmadan** önce kayıtlı. PG'ye dokunan üç talebin üçünde onaylayan İK.
- Etki analizi ve İK kararı ayrı yorumlarda (YAKLAŞIM §4.1 adım 2–3).
- #425'te LOGO ön incelemesi onaylanan çözümün en az 99 kişide yanlış değer göstereceğini ortaya çıkardı. Kapsam İK'ya yeniden onaylatıldı (adım 6). Bu, yordamın amacına göre işlediğini gösteren iyi bir örnektir.
- 12.11'deki dört eksik onay (#284, #321, #333, #355) 14.11'de geriye dönük teyitle kayda geçti. Kabul oturumunda İK T-01…T-16'nın hepsine "Uygun" dedi (kabul formu §4.1).
- **Kalan zayıflık:** Dönemde yazılan İK onay satırlarının 8/8'i (yedi talep; #425'te iki satır) "Bilgi İşlem Birim Sorumlusu bildirdi" biçiminde (B-06). #425'in yeniden onayı yeni bir yorumla değil, eski yorum düzenlenerek yazıldı (B-05).

### 1.3 Hata kayıtlarında "Neden yakalanmadı?" (#390'ın etkinliği)

| Tür | Kayıt | Yanıt |
|---|---|---|
| Elle açılan (hata şablonu) | #404, #419, #420, #422, #423, #430, #441, #444, #446, #473 | **10/10** alan dolu; aşama ve neden yazılı |
| Otomatik `main` kırmızısı | #434, #443, #455, #469, #478, #479, #480, #483, #484 | Şablon alanı yok; **9/9** kayıtta neden yorumda. #469 aslında bir ürün hatasıydı; yorumu #373 ile aynı kökü ve PR'da geçip `main`'de düşmenin nedenini yazıyor |

Yanıtlar biçim değil içerik taşıyor. Örüntüler: test verisi gerçek kalıbı içermiyor; test yalnızca bir kimliğin varlığını sınıyor (#420); önceki düzeltme yalnızca o örneği kapsamıştı (#419, #469; B-13).

---

## 2. 12.11 düzeltici işlerinin etkinliği (bu ekin süreçleri)

| İş | 12.11 bulgusu | Hüküm | Kanıt |
|---|---|---|---|
| #387 İK onayı | TEC.2-7 (M-02) | ✅ **Kök neden giderildi.** Rol CI'da (A26), birleştirme sonrası `main` denetimi (B1); 3/3 PG talebinde İK onayı önce; dört eski talep geriye dönük teyitli; kabulde T-01…T-16 uygun | §1.2; `change-request-rules.cjs`; kabul formu §4.1 |
| #389 ADR ve tahsis | TEC.5-9, 5-10, 5-11 (M-04) | ⚠ **Büyük ölçüde kök neden.** Dizin, başlık ve tahsis CI'da; 23 ADR tutarlı; ADR-0023 (`KR-141`); T1 diyagramları yazıldı ve iki CR'de aynı PR'da güncellendi. **Ama** `KR-099` denetimi ifade arıyor: `KR-147`/`KR-148` sınıflandırmasız geçti (B-10) | `doc-consistency-check.mjs` §3; ADR-0021 1.8–1.9 |
| #390 PR şablonu ve CI | MAN.8-12, 13, 14, 16 (M-06) | ⚠ **Kısmen.** DoD kırpılması (48/48 tam) ve boyut regex'i giderildi; "neden yakalanmadı" alanı 10/10. İnceleme notu kuralı CI'da ama içerik kalıplaştı: kural sağlanıyor, amacı kaçıyor (B-01) | §1.1, §1.3 |
| #392 Belge tutarlılığı | TEC.2-8, TEC.3-9, 3-10, MAN.8-17 (M-08) | ⚠ **PG için kök neden, SYG için madde.** PG §2 sayımı CI'da ve 7 talepte doğru. SYG-PERS başlığı elle düzeltildi (0.27), üç gün sonra #432 ile yeniden bayatladı (B-08). AN-30, AN-31 ve geri bildirim kararı ✔; #114/#118 notu ✔ | SYG-PERS başlığı; PG-PERS §2 |
| #395 Geri yön, kaçan hatalar | TEC.7-11, 7-12 (M-11) | ✅ **Geri yönde kök neden**: `RequirementBackwardScopeTests` 20 izin, 75 eylem, dedektör kendini sınıyor. ⚠ **Kaçan hatalarda kısmen**: yerel deneme kuralı 4/4 uygulandı ve ekran PR'larından yeni hata kaçmadı; ama #419 ve #469 eski örnek düzeltmelerinin tekrarıydı (B-13) | §1.1; #412, #419, #469 |
| #388 Kabul planlaması (TEC.11; SYG-PERS-056, 065) | M-03 | ✅ SYG-PERS-056 negatif testle (0.25), 065 kabulde incelemeyle; 80/80 SYG doğrulanmış | `requirement-traceability-check.mjs` |

**Özet:** Beş işin ikisi kök nedeni kapattı (#387, #395 geri yön). Üçünde amaç kısmen kaçtı (#389, #390, #392). Ortak neden 12.11'deki ile aynı: denetim bir **ifadeyi** veya **kopyanın bir türünü** arıyor, kopyanın öteki türleri elle bakımda kalıyor.

---

## 3. MAN.8 — Kalite güvence

### 3.1 Çıktılar

| # | Çıktı (kısa) | Kanıt | Derece |
|---|---|---|---|
| a | KG yordamları tanımlanır ve uygulanır | **Uygulama:** 48/48 DoD tam, 48/48 başlık, 48/48 onay önce, K5 (a) = 0 (§1.1). Yeni CI kuralları: şablon (A32), yerel deneme (9b), onaylayan rol (A26), bağlı issue milestone'u (A23, #438), amaçlanmayan kapatma ifadesi (A36, #460), kırmızı `main`'de özellik ve gereksinim kapatma (A37, #463), birleştirme sonrası denetim (B1). **Zayıflık:** `İncelenen:` kalıbı (B-01); K-38 ihlalleri (B-02) | **L+** |
| b | Ölçüt ve yöntemler tanımlanır | K1–K6 (YAKLAŞIM §2.5). Kural denetim envanteri (#72; CONTRIBUTING'in 50 kuralı: 31 tam otomatik, 10 kısmen, 9 gerekçeyle incelemede, otomatikleştirilecek 0) | **F** |
| c | Değerlendirmeler yapılır | **Ürün:** CI her PR'da; Bilgi İşlem provası öncesi plan–kod–gereksinim karşılaştırması iki gereksinim–test farkını ve bir ürün hatasını buldu (#419, #420); `v0.3.0-rc.1` konfigürasyon denetimi (A8). **Araç:** her yeni kural, uymayan bir örnekle kendini sınıyor (`pr-rules.cjs` başlığındaki #390 dersi; `doc-consistency-check.mjs` bozuk örnek) | **F** |
| d | Sonuçlar iletilir | 12.11 raporu ve durum raporu 3 dönemin başında; iş planı issue'larda. **Dönem içinde** K değerleri hiçbir yerde raporlanmadı; `KR-101`'in "modül kapanışında" durum raporu bu denetime kaldı (B-03) | **L** |
| e | Olaylar çözülür | `main` olayları: 1eaee8f (#434, ≈11 sa), 94b8ec1 (#443, ≈1 sa), fc4cc28 ilk deneme (#455), d3ba13a (#469, ≈25 sa), 261aef6 `startup_failure` (#478–#480, ≈38 sa doğrulanmamış). 9/9 otomatik kayıt; 9/9 neden yazılı | **F** |
| f | Önceliklendirilmiş problemler ele alınır | #386–#395: **10/10 tamamlandı**; medyan **1,70 gün**, en uzun **19,01 gün** (#386; TLS yenilemesi `KR-139` (6) ile 01.12'ye planlıydı). Dönemde kendi bulduğu dört düzeltici iş (#404, #413, #438, #460) aynı gün CI'a bağlandı. #72 (25.09'dan beri açık) tamamlandı | **F** |

**PA 1.1 = L+** (12.11: L+). Yordam ölçülebilir ve dönem boyunca tuttu. F'nin önünde iki engel var: inceleme kaydının anlamsızlaşması (a) ve dönem içi raporlama (d).

### 3.2 BP kontrolü

| BP | Durum |
|---|---|
| BP1 Hazırlık, bağımsızlık | Strateji ✔. Bağımsızlık: insan veya kurum dışı yok (R-23); bu ek de aynı model ailesinden. **Kısmen** |
| BP2 Ürün değerlendirmesi | ✔ CI, prova öncesi karşılaştırma, A8 konfigürasyon denetimi |
| BP3 Süreç değerlendirmesi | ✔ BP3.2 kurallar kendini sınıyor; envanter §4 "modül sonunda gözden geçirilir" (§3.6) |
| BP4 Kayıt ve raporlar | Kayıtlar ✔ (büyük PR kaydı 14.11, onay kaydı 1.1); dönem ölçümü ✘ (B-03) |
| BP5 Olay/problem | BP5.1 ✔. BP5.4 kök neden ✔ ("Neden yakalanmadı" 10/10). BP5.6 eğilim: iki "örnek düzeltmesi" tekrarı fark edildi, ama hata şablonunda sınıf taraması yok (B-13). BP5.9 ✔ |

### 3.3 PA 2.1 / PA 2.2

- **PA 2.1 = L+** (12.11: L+).
  - (a) K1–K6 hedefli ✔.
  - (c) İş planı izlendi ✔. K2 hedefi (≤ 7 gün) planlı tarihli işle çelişiyor (#386). K3 ilk denemede %89,6, hedefin hemen altında (B-03).
  - (d)(e)(f) ✔.
  - (g) TEC.9/TEC.13 arayüzü otomatik kayıtlarla ✔.
- **PA 2.2 = L+** (12.11: L).
  - (a)(b) YAKLAŞIM, envanter, `pr-rules.cjs` ve `change-request-rules.cjs` tek kaynak ✔.
  - (c) Envanter CONTRIBUTING'le CI'da eşleşiyor (A21 (9)) ✔.
  - (d) Onay kaydı var ama `İncelenen:` içeriği kalıp ✘.
  - (e) ✔.

### 3.4 12.11 bulgularının durumu (MAN.8)

| Bulgu / iş | Durum |
|---|---|
| MAN.8-12 DoD kayması (#390) | ✅ 48/48; CI şablonla karşılaştırıyor |
| MAN.8-13 Boyut denetimi (#390) | ✅ Gerekçe ayrı paragraf, sınamada şablon metni var. Kural sonrası > 1.500 PR olmadığı için gerçek PR'da sınanmadı |
| MAN.8-14 Büyük PR inceleme notu (#390, `KR-140`) | ⚠ Kural CI'da; içerik 46/46 aynı (B-01) |
| MAN.8-15 K1–K6 (durum raporu 3) | ✅ 12.11 dönemi için; ⚠ bu dönemde yine yalnızca denetimde (B-03) |
| MAN.8-16 "Neden yakalanmadı" (#390, #395) | ✅ Şablonda zorunlu; 10/10; beş eski hataya geriye dönük yanıt (#412) |
| MAN.8-17 #114/#118 notu (#392) | ✅ Onay kaydı 1.1 |

### 3.5 KG ölçütleri — dönem değerleri (bu denetimde hesaplandı)

| # | Değer | Hedef | Yöntem |
|---|---|---|---|
| K1 | 12.11 bulguları M-01…M-12: 10 issue (#386–#395), M-05 aynı PR'da, M-12 durum raporu 3'te → **12/12** | %100 | Rapor §6 ↔ issue'lar |
| K2 | #386–#395: medyan **1,70 gün**, en uzun **19,01 gün** (#386, planlı tarih); 10/10 tamamlandı | ≤ 7 gün | `closedAt − createdAt` |
| K3 | `main`'e 48 gönderim: `ci.yml` ilk denemede başarılı **43/48 (%89,6)**; denemelerin **44/48**'i başarılı; 261aef6'da `ci.yml` hiç başlamadı | ≥ %90 | `gh run list --workflow ci.yml --branch main` |
| K4 | **40/48 (%83,3)** | — | PR dalındaki ilk çalışma |
| K5 | (a) **0**; (b) **48/48** | 0; %100 | §1.1 |
| K6 | **2** (#419, #422; insan tarafından bulundu) + gereksinim–test farkı #420. #469 `main`'de CI'da bulundu (K6 tanımı dışında, ama kaçan bir ürün hatası) | 0 | `tur:hata` gövdeleri |

### 3.6 Kural denetim envanteri — modül sonu gözden geçirmesi (envanter §4)

Envanter, incelemeye bırakılan kural ihlal edildiyse kararın yeniden değerlendirilmesini ister. Dokuz kuraldan biri için ihlal kanıtı var:

| Kural | Dönemdeki ihlal | Öneri |
|---|---|---|
| K-38 İşaretlenen DoD maddesi gerçekten yapılmıştır | (1) #433: "Karar kayıt defteri güncellendi" işaretli; KR-146'nın durum hücresine KR-147'nin durumu yazıldı (B-11). (2) #433: "İlgili dokümanlar güncellendi" işaretli; SYG-PERS başlığına #432 eklenmedi (B-08). (3) #421: kabul planındaki `PRM-PRS-02` maddesi çalışan uygulamaya değil ortam dosyasına bakılarak işaretlendi (#423) | Karar yeniden değerlendirilir: K-38'in ölçülebilir parçaları (karar defteri "Değiştirildi →" tutarlılığı, SYG başlık listesi) CI'a; kalan kısım incelemede (B-02) |
| K-05, K-10, K-13, K-14, K-21, K-24, K-25, K-01 | İhlal kanıtı yok (K-05: `main` kayıtlarının 9/9'unda neden yazılı) | Karar sürer |

### 3.7 Yeni bulgular

| Kimlik | Önem | Bulgu ve kanıt | Öneri |
|---|---|---|---|
| **B-01** | Orta | **İnceleme notu kalıplaştı.** `KR-140` neyin incelendiğinin yazılmasını istiyor. #401'den sonraki 46 PR'ın onayındaki `İncelenen:` satırının 46'sı aynı metin. 35'inde arka uç değişikliği yok, 9'u yalnızca belge (#418, #435, #437, #440, #449, #452, #459, #476, #482). Örnek: #435 15 satırlık bir belge değişikliği ama onayı "arka uç ve testler satır satır" diyor. CI satırın varlığını ve uzunluğunu sınıyor. Kalıp metin, PR'ın dosya kümesiyle çelişse de geçiyor. 12.11'deki MAN.8-14 madde düzeyinde kapandı, amacı kaçtı | Düzeltici iş: (1) not PR'ın gerçekten değiştirdiği alanları adlandırır; CI, değişmeyen bir alanın ("arka uç", "üretilen tipler") notta anılmasını uyarı sayar. (2) Ya da not yalnızca > 1.500 satırlık PR'da istenir ve serbest metinle yazılır; küçük PR'da kalıp metin yazılmaz. Karar `KR-` ile kayda geçer |
| **B-02** | Orta | **İncelemeye bırakılan K-38 ihlal edildi** (§3.6, üç örnek). İhlallerin ikisi aynı PR'da (#433, 4.026 satırlık değişiklik talebi uygulaması, birleştirmeden 28 sn önce onaylandı) | Envanterde K-38 "kısmen otomatik" olur; ölçülebilir parçalar B-08 ve B-11'in CI önlemleriyle kapanır. Değişiklik talebi PR'larında DoD'nin belge maddeleri için onaydan önce kısa bir kontrol listesi |
| **B-03** | Düşük | **Dönem içi ölçüm ve iki hedef sapması.** K1–K6 dört hafta boyunca ölçülmedi. Bu ekte hesaplandı: K3 %89,6 (hedef ≥ %90). 261aef6 (07.12, kabul oturumundan bir gün önce) `ci.yml` başlamadan ≈38 saat doğrulanmamış kaldı. K2'nin en uzunu (#386, 19 gün) plana uygundu; ama K2 tanımı planlı tarihi ayırt etmiyor | Modül kapanış durum raporuna (`KR-101`) K değerleri. K2 tanımına "planlı tarihli iş, plan tarihine göre" notu. K1–K6'yı çıkaran betik (`ci-evidence-summary.mjs` benzeri) durum raporuna girdi verir |

---

## 4. TEC.2 — Paydaş ihtiyaç ve gereksinimleri

### 4.1 Çıktılar

| # | Çıktı (kısa) | Kanıt | Derece |
|---|---|---|---|
| a | Paydaşlar tanımlanır | Kabul oturumuna İK karar vericisi, iki İK kullanıcısı, iki personel (biri telefon senaryosu için) katıldı (kabul formu §1); paydaş rolleri planla aynı | **F** |
| b | Kullanım bağlamı | İK ön denemesi (17.11) ve kabul oturumu UAT'de, gerçek LOGO verisiyle; #432'deki ihtiyaç İK'nın ön denemesinden doğdu | **F** |
| c | Kısıtlar | `KR-147`/`KR-148`: ücret sütunu okunmaz, LOGO'ya yazma yok (`KR-003`); talebin gövdesinde | **F** |
| d | İhtiyaçlar | Dönemde üç yeni ihtiyaç: provadan #424, #425 ve İK ön denemesinden #432. Üçü de issue'da, etki analiziyle | **F** |
| e | Öncelik ve PG'ye dönüşüm | PG-PERS 1.10–1.12: kabul kriteri dâhil; §2 sayımı 7 talep, CI'da tutarlı | **F** |
| f | Kritik performans ölçütleri | KPÖ taslağından ayrılış AN-30'da; İK kabulde T-11'i "Uygun" buldu. 12.11 TEC.3-9 tamamlandı | **F** |
| g | Paydaş mutabakatı | 3/3 PG değişikliğinde İK onayı önce (§1.2). Geriye dönük teyit 4/4. Kabulde T-01…T-16 "Uygun", "Değiştirilsin" denen madde yok (`KR-153`). **Eksik:** İK'nın imzaladığı formda T-10 bayat (B-04); İK onaylarının birincil kaydı Bilgi İşlem iletimi (B-06) | **L+** |
| h | Destekleyici sistemler | Issue şablonu "Onaylaması gereken rol" alanı (#387); İK belge seti | **F** |
| i | İzlenebilirlik | PG → SYG 45/45 CI ✔; matris §7 "Kabul" sütunu 45/45 (2.76) ✔ | **F** |

**PA 1.1 = F** (12.11: L+). (f) ve (g) belirgin biçimde iyileşti. Mutabakat döngüsü kabulde kapandı. Kanıt tabanı dar: dönemde dört talep var.

### 4.2 BP kontrolü

BP1 ✔ · BP2 ✔ · BP3 ✔ (kabul senaryoları, PKS/PKG ve T-xx) · BP4 ✔ · BP5 ✔ (BP5.3: İK ön denemesinin geri bildirimi aynı gün talebe dönüştü, #432) · BP6.1 açık mutabakat: değişikliklerde ✔, kabulde ✔; kayıt kusuru B-04.

### 4.3 PA 2.1 / PA 2.2

- **PA 2.1 = L+** (12.11: L).
  - (a) Hedef "onay uygulamadan önce, onaylayan İK" CI'da ✔.
  - (c) Kapsam değişikliği yeniden onaya gitti ✔.
  - (d) RACI'de A = İK artık fiilen uygulanıyor ✔. Ama İK'nın onayı her seferinde aynı Bilgi İşlem kişisi tarafından aktarılıyor; İK'nın doğrudan kanalı yok (B-06).
  - (g) İK ↔ Bilgi İşlem arayüzü: prova ve ön deneme ✔.
- **PA 2.2 = L+** (12.11: L+).
  - (a)(b) YAKLAŞIM §4.1 ve CI ✔.
  - (c) PG §2 CI'da ✔. İmzalı formda T-10 bayat ✘. Onayın düzenlemeyle eklenmesi ✘ (B-05).
  - (d)(e) ✔.

### 4.4 12.11 bulgularının durumu (TEC.2)

| İş | Durum |
|---|---|
| TEC.2-7 İK onayı (#387) | ✅ Kök neden giderildi (§2) |
| TEC.2-8 PG/SYG özetleri (#392) | ✅ PG §2 (CI). ⚠ SYG başlığı yeniden bayat (B-08) |

### 4.5 Yeni bulgular

| Kimlik | Önem | Bulgu ve kanıt | Öneri |
|---|---|---|---|
| **B-04** | Orta | **İK'nın imzaladığı kabul formunda T-10 #425 öncesi anlamı taşıyor.** Form §4.1: "T-10 — Geçmiş, devreye alma gününden başlar — Uygun". Word kopyasında da aynı (`2026-12-08-t1-kabul-formu.docx`). Kabul planında T-10'un yorumu #425 ve #432 ile "işe giriş tarihinden, LOGO görevlendirme geçmişinden" diye değişti (plan 0.5, 0.6). Aynı formun T-16 satırı doğru. Islak imzalar henüz toplanmadı (`KR-153` (4), `KR-107`) | İmzadan önce formun T-10 satırı plandaki metne getirilir ve İK'ya not düşülür. Formdaki T-/PKS-/PKG- başlıkları plandaki tablodan üretilir ya da CI ile karşılaştırılır. Ek C (TEC.11) ile ortak |
| **B-05** | Düşük | **Onay satırı düzenlemeyle eklendi.** #425'in kapsam değişikliği yorumu 16.11 10:26'da "İK'nın yeniden onayı gerekir" diye yazıldı. "Paydaş onayı (kapsam değişikliği): … İK" satırı 14:28'de bu yorum düzenlenerek eklendi (`userContentEdits`). B1 denetimi yorumun `created_at`'ine bakıyor: birleştirmeden sonra düzenlemeyle eklenen bir onay da "önce" sayılır. Bu örnekte zaman uygun (14:28 < 19:58) | Onay her zaman yeni bir yorumla yazılır (YAKLAŞIM §4.1). `change-request-rules.cjs`: onay satırı taşıyan yorum düzenlenmişse `updated_at` esas alınır |
| **B-06** | Gözlem | Dönemde yazılan İK onay satırlarının 8/8'i "İK — sözlü/yazılı (Bilgi İşlem Birim Sorumlusu bildirdi)". İK'nın kendi elinden çıkan tek kayıt kabul formu ve o da ıslak imza bekliyor. RACI'de A = İK; R = Bilgi İşlem tek kişi (R-05) | T2'de İK onayları için yazılı kanal (e-posta kaydının bilgi defterinde, kişisel veri olmadan anılması) değerlendirilir |

---

## 5. TEC.3 — Sistem/yazılım gereksinimleri

### 5.1 Çıktılar

| # | Çıktı (kısa) | Kanıt | Derece |
|---|---|---|---|
| a | Sistem/öğe tanımı | §2.2 öğe konumları koddan (0.26), CI yolları denetliyor ✔ | **F** |
| b | Gereksinimler ve kısıtlar | 80 SYG (SYG-PERS-080 #424 ile, aynı PR'da). Türetilmiş davranış kuralı sürdü: AN-30 (KPÖ), AN-31 (#420, aynı PR) | **F** |
| c | Kritik performans ölçütleri | KPÖ-PERS-1…5; kabul adayında yeniden ölçüm (#449); taslaktan ayrılış AN-30 ve İK T-11 ✔ | **F** |
| d | Analiz | §6 "Paydaşa geri bildirim": AN-19…31 için karar yazılı (0.28). İK'ya gösterilecek AN'ler kabul senaryolarında; AN-19, 24, 25 ve 26 planda kimlikle anılmıyor; içerikleri senaryolarda dolaylı olarak var (ör. PKS-04 evlilik bilgisi, PKS-12 denetim kayıtları, PKS-02 süzgeçler) | **F** |
| e | Destekleyici sistemler | §7 SMTP satırları güncellendi (0.29) | **F** |
| f | İzlenebilirlik | 45/45 PG, 80/80 SYG doğrulanmış (09.12 betik ✓); §2.5 dosya düzeyi tahsis 80 SYG. #420: iki SYG'nin "Test" kanıtı kabul kriterinin bir ögesini sınamıyordu. Kabulden önce elle karşılaştırmada bulundu ve düzeltildi (B-09) | **F** |

**PA 1.1 = F** (12.11: L+). 12.11'de F'nin önünde duran iki eksik (TEC.3-9, 3-10) tamamlandı. Dönemdeki 11 SYG revizyonu (0.25–0.35) ve üç değişiklik talebi aynı düzenle işlendi.

### 5.2 BP kontrolü

BP1 ✔ · BP2 ✔ · BP3 ✔ (BP3.3 geri bildirim kararı yazılı) · BP4.1 Bilgi İşlem onayı PR ile ✔ · BP4.2 ✔ · **BP4.3 baseline ✘**: kabul edildi, etiket var, SYG'de yazılı değil (B-07).

### 5.3 PA 2.1 / PA 2.2

- **PA 2.1 = L+** (12.11: L+).
  - (a)(c) Her değişiklik geçmişe ve aynı PR'a ✔.
  - (c) Planlı bir adım uygulanmadı: "Baseline, T1'in kabul etiketiyle yazılır" (SYG-PERS başlığı; TEC.3 YAKLAŞIM §4) ✘.
- **PA 2.2 = L+** (12.11: L+).
  - (a)(b) Kapsama, kanıt, geri yön (izin, uç nokta) otomatik ✔.
  - (c) Başlıktaki "Kaynak" ve "Tasarım" satırları bayat ✘ (B-08). "Onay durumu" satırı baseline'ı göstermiyor ✘ (B-07).

### 5.4 12.11 bulgularının durumu (TEC.3)

| İş | Durum |
|---|---|
| TEC.3-9 KPÖ ayrılışı (#392) | ✅ AN-30; İK T-11 "Uygun" |
| TEC.3-10 AN geri bildirimi (#392) | ✅ §6 kararı; yeni AN-31 aynı kurala uydu |
| SYG-PERS-056, 065 (#388) | ✅ 056 negatif test (0.25); 065 kabulde incelemeyle |

### 5.5 Yeni bulgular

| Kimlik | Önem | Bulgu ve kanıt | Öneri |
|---|---|---|---|
| **B-07** | Orta | **SYG-PERS'e kabulde baseline yazılmadı (T3'ün tekrarı).** "Onay durumu" satırı 09.12'de hâlâ "Baseline, T1'in kabul etiketiyle yazılır; o zamana kadar geliştirme sürüyor" diyor; SYG-PERS son güncelleme 17.11. `v0.3.0` etiketi var (`KR-153` (3)). `requirement-traceability-check.mjs` baseline'ı bu satırdan okuyor (`isBaselined`). Sonuç: PERS için eksik kanıt hâlâ yalnızca **uyarı**. Bugün 80/80 kanıtlı olduğu için etki yok, ama T2'de bir kanıt kaybolursa CI düşmez. T3'te aynı satır kabulden iki gün sonra düzeltici işle yazılmıştı (#217). Sürüm kontrol listesi B2 bu adımı saymıyor | SYG-PERS "Onay durumu": baseline `v0.3.0` (08.12.2026, `KR-153`). Sürüm kontrol listesi B2'ye "modülün SYG'sine baseline satırı" adımı. CI: `vX.Y.0` etiketi olan modülün SYG'si baseline'sızsa hata |
| **B-08** | Düşük | **SYG başlığı yine bayat (TEC.2-8'in tekrarı).** "Kaynak" satırı değişiklik taleplerini #270, #284, #333, #355, #424, #425 diye sayıyor; #432 yok. #392 bu satırı 14.11'de elle düzeltti; #432 üç gün sonra yine eklemedi. "Tasarım" satırı ADR-0019…0022 (`KR-121`…`KR-126`) diyor; ADR-0023 ve sonraki kararlar yok. #392'nin önlemi PG §2'yi CI'a bağladı, SYG başlığını bağlamadı | Belge düzeltmesi. `doc-consistency-check.mjs`: SYG başlığındaki talep listesi = PG §2'deki talep listesi |
| **B-09** | Düşük | **"Doğrulanmış" bir kimlik araması.** Betik, SYG kimliğini anan bir test olup olmadığına bakıyor. #420: SYG-PERS-031'in metni uygulamadan genişti; PG-PERS-38'in 10 yıl eşiği testte kurulmamıştı. İkisi de G2'de "Test" ile doğrulanmış görünüyordu. Elle yapılan plan–kod–gereksinim karşılaştırması buldu (TEC.11 YAKLAŞIM §2 adım 1); kabul öncesi düzeltildi (0.32; T-14) | Karşılaştırma T2 kabul planının zorunlu adımı olarak kalır ve sonucu doğrulama raporunda sayılır. Kabul kriterinde sayısal eşik olan SYG için testin o eşiği kurduğu incelemede sorulur (TEC.9 ile) |

---

## 6. TEC.5 — Tasarım tanımlama

### 6.1 Çıktılar

| # | Çıktı (kısa) | Kanıt | Derece |
|---|---|---|---|
| a | Öğelerin tasarım özellikleri | `docs/mimari/personel-tasarim-diyagramlari.md` 1.0 (14.11), iki değişiklik talebiyle aynı PR'da 1.1 ve 1.2 ✔; ADR-0019 1.6, ADR-0021 1.8–1.9 ✔ | **F** |
| b | SYG'lerin öğelere tahsisi | SYG-PERS §2.2 koddan, §2.5 80 SYG; CI yolları ve kapsamı denetliyor; SYG-PERS-080 aynı PR'da tahsisli ✔ | **F** |
| c | Tasarım etkinleştiricileri | ✔ | **F** |
| d | Arayüzler | `LH_001_ASSIGN` için sütun izin listesi ve test (ücret sütunu yasak), ADR-0021 §4 ✔ | **F** |
| e | Alternatifler | #425'te seçenekler ve LOGO ön incelemesi issue'da; ADR-0021'de `KR-148` gerekçesi var. "Bir kez aktarım" çözümünün terk edilişi ADR'de alternatif olarak değil revizyon notu olarak duruyor | **L+** |
| f | Tasarım ürünleri | Modül tasarımı 22.10'da gözden geçirilmişti. Dönemde `KR-148` atama dönemlerinin kaynağını değiştirdi: HRMS'in ürettiği dönemler yerine LOGO geçmişinin yansıması, her senkronizasyonda silme+ekleme, `Source` alanı kalktı. Onaydan 23 dk sonra açılan, 1.362 satırlık bir PR'la ve bağımsız gözden geçirme olmadan uygulandı | **L+** |
| g | Destekleyici sistemler | ✔ | **F** |
| h | Tasarım ↔ mimari varlık | Diyagram + tahsis + matris "Tasarım" sütunu ✔ | **F** |

**PA 1.1 = L+** (12.11: L+). (a), (b) ve (h) 12.11'in TEC.5-11'ini tamamen kapattı ve sürdü. F'nin önünde, değişiklik talebiyle tersine dönen bir kararın gerekçe ve gözden geçirme düzeni (e, f) duruyor.

### 6.2 ADR güncelliği ve `KR-099` (#389'un etkinliği)

| Kontrol | Sonuç |
|---|---|
| Dizin ↔ ADR geçmişi | ✔ 23/23 (CI, 09.12) |
| Başlık "Karar defteri karşılığı" | ✔ ADR-0019 `KR-146`, ADR-0021 `KR-147`, `KR-148` başlıkta |
| ADR metni kararları yansıtıyor | ✔ ADR-0021 §2 `KR-148`'i anlatıyor; ADR-0019 §6 `KR-146`'yı |
| `KR-099` sınıflandırması | ⚠ ADR-0019 1.6: `KR-146` "`KR-099` (1) kapsamında yerinde genişletme" ✔. **ADR-0021 1.8 ve 1.9: `KR-147`, `KR-148` için sınıflandırma yok** (B-10) |
| Karar defteri durum sütunu | ✘ KR-146 ve KR-147'nin durumları yer değiştirmiş (B-11) |
| Değişiklik geçmişi tabloları | ⚠ ADR dizininde iki ayrı "0.19" satırı (17.11 `KR-148` ve 16.11 #430), tarih sırası bozuk; matriste 2.71 (16.11) 2.70'ten (15.11) önce (B-12) |

### 6.3 BP ve PA 2.1 / PA 2.2

BP1 ✔ · BP2 ✔ · BP3 ✔ · BP4.1 gerekçe kısmen (B-10) · BP4.2 tahsis ✔ · BP4.3 tasarım durumu kısmen (B-11) · BP4.4 baseline `v0.3.0` ✔.

- **PA 2.1 = L+** (12.11: L).
  - (a) YAKLAŞIM §2.4–§2.5 ✔.
  - (c) Diyagram ve ADR'ler değişiklik talebiyle aynı PR'da güncellendi ✔.
  - (c) Tasarım gözden geçirmesi "modül başına bir kez"; tasarımı tersine çeviren talep için tetikleyici yok ✘.
- **PA 2.2 = L** (12.11: L−).
  - (a)(b) Dört CI kuralı ✔.
  - (c) Karar defterinde yanlış durum (B-11). Geçmiş tablolarında tekrar eden sürüm (B-12). `KR-099` sınıflandırması eksik (B-10).
  - (d) PR onayı ✔.

### 6.4 12.11 bulgularının durumu (TEC.5)

| İş | Durum |
|---|---|
| TEC.5-9 ADR bayatlığı (#389) | ✅ Dizin, başlık, metin; CI'da ve dönemde tuttu |
| TEC.5-10 `KR-099` sınıflandırması (#389, `KR-141`) | ⚠ `KR-130`, `KR-131` sınıflandırıldı (ADR-0023). Denetim ifade arıyor; `KR-147`/`KR-148` sınıflandırmasız geçti (B-10) |
| TEC.5-11 Tahsis ve diyagram (#389) | ✅ §2.2/§2.5 CI'da; diyagramlar yazıldı ve iki kez aynı PR'da güncellendi |

### 6.5 Yeni bulgular

| Kimlik | Önem | Bulgu ve kanıt | Öneri |
|---|---|---|---|
| **B-10** | Orta | **`KR-148` bir ADR kararını tersine çevirdi, sınıflandırılmadı.** ADR-0021 §2'nin ilk hâli: dönemleri senkronizasyon açar ("değişikliği gördüğü gün"). `KR-147` buna bir kerelik LOGO aktarımı ekledi. `KR-148` her ikisinin yerine "dönemler yalnızca LOGO'dan, her çalışmada eşitleme" koydu ve kaynak alanını kaldırdı. Bu, `KR-099` (2) "yerine başka çözüm koyan" ya da en azından (3) "belirsiz" sınıfıdır. ADR-0021 1.8 ve 1.9 yerinde revize edildi; geçmiş satırlarında `KR-099` gerekçesi yok. CI'ın (c) kuralı yalnızca karar metninde "bu kararla revize edildi" geçerse çalışıyor; `KR-147`/`KR-148` "ADR-0021 §2" diye anıyor. TEC.5-10'un aynı örüntüyle tekrarı | (1) `KR-147`, `KR-148` için sınıflandırma kararı: yeni ADR ya da ADR-0021 geçmişinde `KR-099` gerekçeli satır. (2) CI: karar metninde ADR anan ve bir ADR geçmiş satırında geçen her `KR-1xx` için o satırda `KR-099` ibaresi ya da yeni ADR'nin "Değiştirdiği:" satırı aranır. (3) TEC.5 §2.5'e tetikleyici: bir ADR kararını tersine çeviren değişiklik talebinde bağımsız alt ajan gözden geçirmesi, uygulama PR'ından önce |
| **B-11** | Orta | **Karar defterinde iki kararın durumu yer değiştirmiş.** KR-146 (elle sicil sırası, yürürlükte) durum hücresi: "**Değiştirildi** → `KR-148`: (1) 'bir kez aktarım' ve (6) … yerine bütün dönemler LOGO ile sürekli eşitlenir". Bu metin KR-147'ye aittir. KR-147'nin durumu ise "Yürürlükte"; oysa `KR-148` "KR-147'nin (2)–(5). maddeleri sürer" diyor. Hata #433 (1eaee8f, 17.11) ile girdi. PR incelemesi, CI, prova, kabul hazırlığı ve kabul PR'ı (#482, karar defterini değiştirdi) görmedi. Okuyan, yürürlükteki sıralama kuralının kalktığını, kalkan aktarım kuralının sürdüğünü sanar | Belge düzeltmesi (KR-146 Yürürlükte; KR-147 Değiştirildi → `KR-148`). CI: "Değiştirildi → KR-x" diyen kararın kimliği KR-x'in metninde geçmeli |
| **B-12** | Düşük | **Değişiklik geçmişi tablolarında sürüm tekrarı ve sıra.** ADR dizini: iki "0.19" (17.11 ve 16.11). Matris: 2.71 (16.11) satırı 2.70'in (15.11) önünde. Başlık tarihi ↔ son satır denetimi bunu görmez. Paralel dallarda aynı sürümün alınmasından kaynaklanıyor | `doc-consistency-check.mjs`: geçmiş tablosunda sürüm tekil ve artan, tarih azalmayan |

---

## 7. TEC.7 — Gerçekleştirme

### 7.1 Çıktılar

| # | Çıktı (kısa) | Kanıt | Derece |
|---|---|---|---|
| a | Gerçekleştirme kısıtları | Yeni mimari testleri: `RequirementBackwardScopeTests` (#395), `LogTemplatePersonalDataTests` (#464), `AsciiIdentifierTests` ve ön yüz karşılığı (#465), `ShortSubstringAssertionTests` (#404); lint kuralı `useSearchParams` yasağı (#469) ✔ | **F** |
| b | Öğe gerçeklenir | Üç değişiklik talebi 16–17.11'de gerçeklendi (#427, #429, #433; 935–1.491 satır), 80/80 SYG kanıtlı. Kaçan ürün hatası: #419, #422 (insan), #469 (`main` CI). İkisi önceki düzeltmenin yalnızca bir örneği kapsamasından (B-13) | **L+** |
| c | Paketlenir veya saklanır | `v0.3.0-rc.1` (18.11) ve `v0.3.0` (09.12) açıklamalı etiketler `42d62bf`'de; CHANGELOG [0.3.0] ✔. Kabul edilen sürümde bilinen bir hata var (#469, 22.11'de `main`'de düzeltildi); kabul raporunda anılmıyor (B-14) | **L+** |
| d | Destekleyici sistemler | Playwright, Testcontainers, yük betikleri depoda (#397) ✔ | **F** |
| e | İzlenebilirlik | Matris §7 her talep ve hata satırında güncel (2.69–2.75). Geri yön: parametre, LOGO alanı, izin, uç nokta ✔ | **F** |

**PA 1.1 = L+** (12.11: L+). Çıktıların üçü F'de. Gerçekleştirmenin kendisi (b) ve paketleme (c), kaçan hatanın tekrar eden sınıfı ve kabul edilen sürümdeki bilinen hata yüzünden L+.

### 7.2 PR disiplini ve geri yön

PR disiplini §1.1'de. 12.11'e göre:
- DoD bütünlüğü 17 PR'lık kırpılmadan 48/48 tama çıktı.
- ≤ 400 satır oranı %55'ten %71'e çıktı.
- Yerel deneme kuralı dört ekran PR'ında uygulandı.
- Geri yön kapsamı izin ve uç noktaya genişledi: test 20 izin kodunun her birini bir SYG satırında, 75 eylemin her birini bir SYG/PG kimliğinde arıyor ve dedektörünü dört örnekle sınıyor.

### 7.3 PA 2.1 / PA 2.2

- **PA 2.1 = L+** (12.11: L).
  - (a) Boyut hedefi ölçülüyor; K4 %83,3 ✔.
  - (c) Değişiklik talepleri issue → PR düzeninde ✔. #432'nin uygulaması onaydan 23 dk sonra 1.362 satırla açıldı. Yordam (adım 6) onaydan önce taslağa izin veriyor ✔.
  - (c) Hata sınıfı izlenmiyor ✘ (B-13).
- **PA 2.2 = L** (12.11: L).
  - (a)(b) `pr-rules.cjs` tek kaynak ✔.
  - (c) Matris ve CHANGELOG ✔.
  - (d) Onay kaydı 48/48, ama içerik kalıp (B-01). DoD'de işaretli belge maddeleri iki kez gerçekte yapılmamış (B-02).
  - (e) ✔.

### 7.4 12.11 bulgularının durumu (TEC.7)

| İş | Durum |
|---|---|
| TEC.7-11 Geri yön (#395) | ✅ İzin ve uç nokta testli; kök neden giderildi |
| TEC.7-12 Onaydan sonra bulunan hatalar (#395) | ⚠ Yerel deneme 4/4; "neden yakalanmadı" 10/10. Ama #419 ve #469 önceki örnek düzeltmelerinin tekrarı (B-13) |
| TEC.7-8, 7-9 DoD ve boyut (#390) | ✅ |

### 7.5 Yeni bulgular

| Kimlik | Önem | Bulgu ve kanıt | Öneri |
|---|---|---|---|
| **B-13** | Orta | **Örnek düzeltmesi iki kez tekrar etti.** #357'de önbellek yenilemesi yalnızca görev ekranında düzeltilmişti; aynı sınıf #419'da referans veri ekranında çıktı ("Aynı hata sınıfı #357'de … yalnızca o ekran düzeltildi"). #373'te "Temizle" yolu bir koşulla kapatılmıştı; aynı kök (React Router güncelleyicisinin çizim anındaki parametreyi kullanması) #469'da `main`'i kırdı. İkinci düzeltmeler kalıcı: önek tabanlı yenileme; ortak kanca, lint yasağı ve yarışı üreten test. Ama bunu sağlayan bir kural yok: hata şablonu "Neden yakalanmadı?" diye soruyor, "aynı sınıf başka nerede?" diye sormuyor | Hata şablonuna zorunlu alan: "Aynı sınıf başka nerede olabilir; tarandı mı?" Kalıcı önlem (lint, ortak kanca, test) yoksa gerekçesi yazılır. T1'in kaçan hatalarına (#306, #315, #338, #357, #373, #419, #422, #469) geriye dönük sınıf taraması |
| **B-14** | Düşük | **Kabul edilen sürümde bilinen hata.** `v0.3.0` = `v0.3.0-rc.1` (`42d62bf`, 18.11). #469 (arama yazılırken seçilen görünüm kaybolabilir) 21.11'de bulundu, 22.11'de `main`'de düzeltildi (#470). Kabul raporu ve formu bundan söz etmiyor ("kabulde `[HATA]` kaydı açılmadı" ifadesi doğru ama eksik). Veri veya yetki etkisi yok | Kabul raporuna "adaydan sonra `main`'de düzeltilen ürün hataları" satırı; sürüm kontrol listesine aynı adım. Ek C (TEC.11) ile ortak |
| **B-15** | Gözlem | Dönemde `KR-140` (büyük PR inceleme notu) ve yeni boyut kuralı hiç tetiklenmedi: kuraldan sonra > 1.500 PR yok. #427 1.491 satırla sınırın 9 satır altında kaldı; gövdesi "1.488" diyor | Sınıra çok yakın PR'lar bir sonraki denetimde ayrıca sayılır |

---

## 8. Süreçler arası gözlemler ve güçlü yönler

1. **Düzeltici işler artık kalıcı ve ölçülebilir.** 12.11'in on işi ortalama iki günde tamamlandı. Dönemde kendi bulunan dört sorun (#404, #413, #438, #460) aynı gün CI kuralına dönüştü. Kural denetim envanteri (#72) bu düzeni CONTRIBUTING'in bütününe yaydı: 50 kuralın 41'i tam veya kısmen otomatik.
2. **Ama "biçim/anlam" boşluğu yer değiştirdi, kapanmadı.** 12.11'de onay rolü ve boyut gerekçesi kalıbı vardı; bunlar kapandı. Şimdi inceleme notu kalıbı (B-01) ve `KR-099` ifadesi (B-10) var. Her yeni kural aynı soruyla yazılmalı: "Kural, amacına aykırı ama biçime uygun bir girdiyle geçer mi?" `pr-rules.cjs` bunu uymayan bir örnekle sınıyor; uyan ama anlamsız bir örnekle sınamıyor.
3. **Kopyalar.** CI'a bağlanan kopyalar hiç kaymadı: ADR dizini, PG §2, SYG sayımları. Elle bakılan kopyalar kaydı: SYG başlığı, karar defteri durum sütunu, imzalı formdaki T-10, SYG baseline satırı. Dördü de değişiklik talebi ya da kabul gibi **çok belgeye aynı anda dokunan** işlerde kaydı.
4. **Değişiklik talebi yordamı olgunlaştı.** #425'te LOGO ön incelemesi onaylanan çözümün yanlış olacağını gösterdi; kapsam İK'ya yeniden götürüldü ve daha doğru bir çözüm kabul edildi. İK ön denemesi aynı gün yeni bir talebe dönüştü (#432). Bu, TEC.2'nin amacına uygun işleyişin somut kanıtıdır.
5. **Bağımsızlık.** Plan–kod–gereksinim karşılaştırması ve bu denetim aynı model ailesinden. İnsan veya kurum dışı bağımsızlık yine yok (R-23). B-04 ve B-11 gibi kusurlar, insan gözünün de (kabul oturumu dâhil) kaçırdığı türden.

**Güçlü yönler (korunmalı):**
- 48/48 PR'da DoD, başlık, etiket, milestone ve onay disiplini; kırmızıyla birleştirme 0.
- PG değişikliklerinde İK onayı uygulamadan önce (3/3); dört eski talebin geriye dönük teyidi; kabulde 16 teyit maddesinin 16'sı "Uygun".
- Kabulden önce elle yapılan plan–kod–gereksinim karşılaştırması iki gereksinim–test farkını ve bir ürün hatasını yakaladı.
- Geri yön kapsamı dört boyutta (parametre, LOGO alanı, izin, uç nokta) otomatik.
- Hata kayıtlarında "neden yakalanmadı" 10/10 içerikli; iki tekrarda kalıcı önlem (önek tabanlı yenileme; ortak kanca + lint).
- Tasarım diyagramları ve ADR'ler değişiklik taleplerinin kendi PR'ında güncel tutuldu.

---

## 9. Öncelikli iş listesi (bu ek)

| # | Öncelik | İş | Bulgu | Zamanlama |
|---|---|---|---|---|
| 1 | Orta | Kabul formunda T-10 satırının düzeltilmesi; form başlıklarının plandan üretilmesi veya CI karşılaştırması | B-04 | Islak imzadan önce |
| 2 | Orta | SYG-PERS'e baseline `v0.3.0`; sürüm kontrol listesi B2 adımı; baseline'sız kabul edilmiş modül için CI hatası | B-07 | T2'nin ilk PR'ından önce |
| 3 | Orta | Karar defteri KR-146/KR-147 durum düzeltmesi; "Değiştirildi →" tutarlılık denetimi | B-11 | Hemen |
| 4 | Orta | `KR-147`/`KR-148` için `KR-099` sınıflandırması; ifadeye bağlı olmayan CI kuralı; tasarımı tersine çeviren talepte bağımsız gözden geçirme tetikleyicisi | B-10 | T2 tasarımından önce |
| 5 | Orta | İnceleme notunun PR'ın dosya kümesiyle tutarlılığı ya da kuralın kapsamının daraltılması (`KR-`) | B-01 | Sürekli iyileştirme |
| 6 | Orta | K-38'in kısmi otomasyonu; envanter kararının güncellenmesi | B-02 | B-08, B-11 ile |
| 7 | Orta | Hata şablonuna "aynı sınıf başka nerede?" alanı; T1 kaçan hatalarında geriye dönük sınıf taraması | B-13 | Sürekli iyileştirme |
| 8 | Düşük | SYG başlığı "Kaynak/Tasarım" düzeltmesi ve PG §2 ile CI karşılaştırması | B-08 | B-07 ile |
| 9 | Düşük | Onayın yalnızca yeni yorumla yazılması; düzenlenmiş yorumda `updated_at` | B-05 | Sürekli iyileştirme |
| 10 | Düşük | Geçmiş tablosunda sürüm tekilliği ve sırası | B-12 | Sürekli iyileştirme |
| 11 | Düşük | Kabul raporunda "adaydan sonra düzeltilen hatalar" satırı | B-14 | T2 kabul planı |
| 12 | Düşük | Modül kapanış durum raporunda K1–K6; K2 tanımına planlı tarih notu | B-03 | `KR-101` sınırı (12.12.2026) |
| 13 | Gözlem | T2 kabul planında plan–kod–gereksinim karşılaştırmasının zorunlu adım olarak kalması | B-09 | T2 kabul planı |

---

## Ek — Başlıca kanıt konumları

- `docs/33061/MAN.8-kalite-guvence/{YAKLASIM.md §2.5, kural-denetim-envanteri.md (1.3), kayitlar/2026-11-14-t1-buyuk-pr-kaydi.md, kayitlar/2026-10-04-pr-onay-kaydi.md (1.1)}`
- `docs/33061/TEC.2-paydas-ihtiyac-ve-gereksinimleri/{YAKLASIM.md §4.1, paydas-gereksinimleri/PG-PERS.md (1.9–1.12, §2)}`
- `docs/33061/TEC.3-sistem-yazilim-gereksinimleri/{YAKLASIM.md §4, gereksinimler/SYG-PERS.md (başlık, §6, 0.25–0.35)}`
- `docs/33061/TEC.11-gecerleme/{T1-kabul-plani.md (0.1–0.12, §6.2), kayitlar/2026-12-08-t1-kabul-formu.md ve .docx (§4.1 T-10), raporlar/2026-12-08-t1-kabul-raporu.md}`
- `docs/adr/README.md` (0.15–0.35), `ADR-0019` (1.5–1.6), `ADR-0021` (1.7–1.9), `ADR-0023`; `docs/mimari/personel-tasarim-diyagramlari.md` (1.0–1.2)
- `docs/karar-kayit-defteri.md` (`KR-139`…`KR-153`; KR-146 ve KR-147 durum sütunu)
- `docs/33061/izlenebilirlik-matrisi.md` (2.69–2.76)
- `.github/scripts/{pr-rules.cjs, change-request-rules.cjs, doc-consistency-check.mjs, requirement-traceability-check.mjs}`, `.github/workflows/{pr-traceability-check.yml, branch-protection-check.yml}`, `.github/PULL_REQUEST_TEMPLATE.md` (27 madde), `.github/ISSUE_TEMPLATE/03-bug.yml`
- `src/backend/tests/Dsg.Hrms.Architecture.Tests/RequirementBackwardScopeTests.cs`
- GitHub: PR #396–#482 (48); issue #386–#395, #415, #424, #425, #432, #284, #321, #333, #355; hata kayıtları #404, #419, #420, #422, #423, #430, #434, #441, #443, #444, #446, #455, #469, #473, #478–#480, #483, #484; #72, #408, #413, #438, #460, #463, #464, #465

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-12-09 | 1.0 | İlk sürüm (#485) | Bilgi İşlem |
