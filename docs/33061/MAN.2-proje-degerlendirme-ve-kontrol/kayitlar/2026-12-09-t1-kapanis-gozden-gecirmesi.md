# T1 Personel Yönetimi — Kapanış Gözden Geçirmesi (G4)

**Belge kimliği:** MAN.2-KGG-2026-12-09-T1
**Süreç:** MAN.2 — Proje Değerlendirme ve Kontrol (YAKLAŞIM §2.4)
**Modül:** T1 Personel Yönetimi · **Sürüm:** `v0.3.0` (`42d62bf`)
**Hazırlayan:** Bilgi İşlem · **Tarih:** 2026-12-09
**Karar veren (G4):** Doğuş Uçanok, Bilgi İşlem Birim Sorumlusu (RACI: A/R). Karar bu belgenin PR onayıyla yürürlüğe girer (`KR-096`).

---

## 1. Kapılar

| Kapı | Tarih | Kanıt |
|---|---|---|
| G1 — Gereksinim onayı | 19.10.2026 | `TEC.2-…/kayitlar/2026-10-19-personel-gereksinim-toplantisi.md`; PG-PERS 45 gereksinim |
| G2 — Geliştirme tamam | 15.11.2026 (kabul adayına göre yeniden kaydedildi) | `TEC.9-dogrulama/raporlar/2026-11-15-t1-dogrulama-raporu.md` |
| G3 — Kabul | 08.12.2026 | `TEC.11-gecerleme/kayitlar/2026-12-08-t1-kabul-formu.md`; `KR-153` |
| **G4 — Kapanış** | **09.12.2026** | Bu belge; alınan dersler (`2026-12-09-t1-alinan-dersler.md`); modül sonu süreç denetimi (`MAN.8-…/raporlar/2026-12-09-t1-modul-sonu-denetimi.md`) ve konfigürasyon denetimi (`MAN.5-…/raporlar/2026-12-09-t1-konfigurasyon-denetimi.md`) |

---

## 2. Plan ile gerçekleşen

| Konu | Plan | Gerçekleşen | Sapma ve gerekçe |
|---|---|---|---|
| Modül sırası | T3'ten sonra T1 (plan 0.3) | T1 ikinci modül | Yok |
| Kapsam | PG-PERS: 45 onaylı gereksinim | 45 / 45 karşılandı ve kabul edildi; 80 SYG | PG-PERS-24 ve 34'ün işlevi T2'de gelir; T1'de geçiş kuralı kabul edildi (kabul raporu §4) |
| Kapsam değişikliği | — | 13 değişiklik talebi: geliştirmede 9, kabul hazırlığında 4 (#415, #424, #425, #432) | Kabul hazırlığındakilerin üçü Bilgi İşlem provasından doğdu (sicil sırası, tarihçenin başlangıcı). Hepsinde İK onayı birleştirmeden önce kayıtlı (#387) |
| Sürüm | Modül başına bir MINOR (`KR-097`) | `v0.3.0`; tek kabul adayı (`rc.1`) | Yok. T3'te beş aday gerekmişti; D-01 işe yaradı |
| Kabul tarihi | 16–20.11.2026 (`KR-139` (5)) | 08.12.2026 | İki erteleme: `KR-151` (23–27.11), `KR-152` (08.12). Nedeni İK takvimi. Erteleme plana 10 gün geç işlendi (denetim A-02) |
| Kabul | G3 | Koşulsuz kabul; kabulde hata kaydı yok | Adaydan sonra `main`'e gelen iki düzeltme (#469, #473) kabul edilen sürümde yok ve değerlendirilmedi (#486) |

---

## 3. Ölçütler (plan §8.1)

| Ölçüt | Değer |
|---|---|
| Modül çevrim süresi (gereksinim → kabul) | **50 gün**: G1 19.10 → G2 15.11 (27 gün) → G3 08.12 (23 gün). T3: 20 gün |
| Kabul testinde çıkan bulgu | **0** (oturumda). Bilgi İşlem provasında 4 bulgu; hepsi oturumdan önce kapandı |
| Değişiklik talebi | **13** (T1 toplamı) |
| Test kapsamı (`v0.3.0`) | Arka uç satır **%91,2**, dal %83,7; ön yüz satır %84,2. 1.331 arka uç + 386 ön yüz testi ve 22 uçtan uca senaryo, tamamı geçti |
| Hata kaydı | T1 döneminde (19.10–08.12) 33 `[HATA]` kaydı; hepsi kapalı. Kaçan ürün hatası (K6): geliştirmede 5, kabul hazırlığında 2 |
| Düzeltici faaliyet | T1 döneminde 13 kayıt; 12'si kapalı, #477 açık. Modül sonu denetiminden 11 yeni (#486–#496) |
| İzlenebilirlik kapsaması | 45 / 45 kalem kaynaktan kabule eksiksiz, **%100** (matris §6) |

---

## 4. T3 alınan derslerinin uygulanması

T3 alınan dersleri (`2026-10-13-t3-alinan-dersler.md`) her dersin T1'de uygulanmasını ve bu gözden geçirmede kontrol edilmesini ister.

| Ders | T1'de | Kanıt |
|---|---|---|
| D-01 İK denemesi ve Bilgi İşlem provası adaydan önce | ✅ Uygulandı: prova 15.11, İK ön denemesi 17.11, aday 18.11. Tek aday yetti | Kabul raporu §3 |
| D-02 Katalogdaki her parametre onaylı SYG'ye bağlı ve kullanılıyor | ⚠️ Kısmen: T1 parametrelerinin varsayılanları onaylı gereksinimle testte karşılaştırılıyor. Kullanılmayan parametreyi yakalayan otomatik test yok | `ParameterCatalogTests`; #496'ya eklendi |
| D-03 Kabul planı ekranda denenir | ✅ Uygulandı ve genişletildi: provadan önce plan–kod–gereksinim karşılaştırması iki gereksinim–test farkını ve bir hatayı buldu | #419, #420 |
| D-04 Sürüm adımları tek kontrol listesinde | ✅ Uygulandı: `surum-kontrol-listesi.md`; CI kanıt özeti etiketle aynı gün. Listede eksik adımlar çıktı: entegrasyon raporu, SYG baseline, adaydan sonraki düzeltmeler | #486, #488; liste 1.5 |
| D-05 Yerel ortam her birleştirmeden sonra derlenir | ✅ Uygulandı (A11); metin "aynı commit" diyor, uygulamada `main`'den derleniyor (denetim A-10) | Dağıtım kaydı |
| D-06 Kabul formunun saklama yeri kabulden önce belli | ✅ Uygulandı | BK-32, BK-24 |
| D-07 Ortak belgelere dokunan PR'lar sırayla açılır | ⚠️ Kısmen: dönemde ortak belgede bir çakışma yaşandı (#472) | — |
| D-08 Kabul katılımcıları farklı birimlerden | ✅ Uygulandı: Kalite ve Yönetim Ofisi | Kabul raporu §2 |

---

## 5. Değerlendirme

**İyi gidenler**
- Tek kabul adayı ve koşulsuz kabul. T3'ün dersleri sırayı doğru kurdu.
- Kabul öncesi karşılaştırma ve prova, İK'nın göreceği hataları oturumdan önce yakaladı.
- İK, değişiklik taleplerini UAT'de kendi verisiyle görerek verdi. Üçü kabulde ayrıca teyit edildi (T-15, T-16).
- Kan grubu (özel nitelikli veri) şifreli, rol sınırlı ve gizlilik taahhüdü 5/5 olarak kabulden geçti.

**Sapmalar**
- Çevrim 50 gün sürdü; kabul beklemesi plana geç işlendi.
- Entegrasyon raporu kabul edilen sürüme bağlanmadı (T3'te de aynı).
- SYG baseline'ı kabulde yazılmadı (T3'te de aynı).
- Adaydan sonra gelen iki düzeltme değerlendirilmedi.
- Sunucuda elle yapılan üç işlemde yazılı adım gerçekleşmedi.
- Durum raporları Üst Yönetim'e iletilmedi.

Ayrıntı ve önlemler: `2026-12-09-t1-alinan-dersler.md` ve modül sonu denetimi §6.

---

## 6. Açık kalanlar (T1 kapandıktan sonra izlenir)

| Konu | Sahibi | Kayıt |
|---|---|---|
| Islak imzalar (T1 kabul formu); imzadan önce T-10 notu İK'ya gösterilir | Doğuş Uçanok | BK-24, `KR-107`, #486 |
| `v0.3.0`'da bulunmayan #469 ve #473 düzeltmeleri için karar | Bilgi İşlem | #486 |
| PG-PERS-24 ve 34'ün T2 kabulünde senaryo olarak denenmesi | T2 | Kabul raporu §4 |
| SYG-PERS-065 karşılaştırmasının üretim geçişinde yinelenmesi | Geçiş (AS) | Kabul raporu §4; #496 |
| Çalışan izin listesinin sağlık ucunda gösterilmesi | Bilgi İşlem | #477 |
| Üst Yönetim ve İK teyidi (`KR-139`) | Doğuş Uçanok | Durum raporu 4 §6; #487 |
| Modül sonu denetiminin düzeltici işleri | Bilgi İşlem | #486–#496 |

---

## 7. G4 kararı

T1 Personel Yönetimi **kapanmıştır.** Kapsam karşılandı ve kabul alındı. Baseline `v0.3.0` etiketlendi; SYG-PERS'e de yazıldı. Açık kalanlar sahipleriyle kayıtlıdır. Modül sonu süreç denetimi ve tam konfigürasyon denetimi bu kapanışla birlikte yapıldı (`KR-110`).

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-12-09 | 1.0 | İlk sürüm (#485) | Bilgi İşlem |
