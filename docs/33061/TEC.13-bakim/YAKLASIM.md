# TEC.13 — Süreç Yaklaşımı

**Belge kimliği:** TEC.13-YAK
**Süreç:** TEC.13 — Bakım
**Son güncelleme:** 2026-12-12
**Karşıladığı öznitelik maddeleri:** `PA 2.2 (a)`: sürecin dokümante edilmiş bilgi gereksinimleri belirlenir. `PA 2.2 (b)`: bu bilginin kontrol gereksinimleri belirlenir.

> **Yaklaşım belgesi nedir?** Sürecin **nasıl işletildiğini** tanımlar: hangi bilgi
> üretilir, hangi biçimde, kim üretir, nasıl kontrol edilir.

---

## 1. Sürecin amacı ve sınırı

Bakım, sistemin hizmet verebilir durumda kalmasını sağlar: arızaları giderir, ortam ve bağımlılıklardaki değişikliklere uyarlar, sorunları oluşmadan önler (TS ISO/IEC TS 33061, TEC.13).

Üretim ortamı henüz yoktur. Bakım bugün **geliştirme, CI ve UAT** üzerinde yapılır. Bakımın üç türü fiilen işletilmektedir:

| Tür | Ne | Örnek |
|---|---|---|
| **Düzeltici** | Bulunan hatanın giderilmesi | #97, #103, #137, #138 |
| **Önleyici** | Bağımlılık ve taban imaj açıklarının kapatılması; sertifika ve saat gibi ortam koşullarının izlenmesi | CVE-2026-84782 (PR #108), #149, R-18, R-20, R-21 |
| **Uyarlayıcı** | Kabul edilmiş bir kuralın gerçek veriye göre değiştirilmesi | #77 (`[DEĞİŞİKLİK]`, MAN.2 akışı) |

**Kapsamda değildir:** yeni yetenek eklemek. Yeni yetenek gereksinim olarak TEC.2'den başlar.

---

## 2. Süreç nasıl işletilir?

### 2.1 Hata bulunduğunda

1. **Kayıt açılır:** `[HATA]` issue'su, `03-bug.yml` şablonuyla. Şablon `tur:hata` ve `surec:TEC.13` etiketlerini koyar; ortam ve şiddet (Kritik, Yüksek, Orta, Düşük) zorunludur. Kişisel veri yazılmaz; `traceId` yeterlidir.
2. **Kayıt doldurulur.** İyi bir hata kaydında şunlar bulunur (örnek: #97, #103, #137, #138):
   - belirti ve nasıl görüldüğü;
   - kök neden;
   - neden şimdiye kadar görülmediği;
   - **aynı sınıfın başka nerede olabileceği** (şablonda "Aynı sınıf başka nerede?": sınıf, tarama ve kalıcı önlem; aşağıda 4a);
   - etki (UAT, üretim, tasarım);
   - düzeltme;
   - regresyon testi.
3. **Öncelik verilir:** `oncelik:yuksek`, `oncelik:orta` veya `oncelik:dusuk`. Etiket yoksa "Hata kaydı etiketleri" iş akışı onu şablondaki şiddetten türetir (Kritik ve Yüksek → yüksek, Orta → orta, Düşük → düşük); şiddet alanı yoksa issue'ya not yazar. Elle verilen öncelik değiştirilmez (#393).
   **Hedef çözüm süresi (`KR-160`):** `oncelik:yuksek` 1 iş günü (`main` kırmızısı ve güvenlik açığı dahil), `oncelik:orta` 5 iş günü, `oncelik:dusuk` bir sonraki modül sonu denetimine kadar. Süre kaydın açılışından başlar; iş günü Pazartesi–Cuma. Sağlık taraması (`main-health-sweep.yml`, 6 saatte bir) süresini aşan açık yüksek ve orta kaydı uyarı ve çalışma özeti olarak gösterir (`resolution-target-check.mjs`); kayıt açmaz. Düşük öncelikliler modül sonu denetiminde sayılır.
   **Dependabot uyarısı:** CI'ın iş akışı anahtarı Dependabot uyarılarını okuyamaz. Orta ve üstü açık zamanlanmış CI'da (ADR-0011 §6 B7) en geç ertesi sabah `main` kırmızısı olarak kayda girer. Düşük önemli uyarı CI'ı düşürmez; Dependabot e-postası gelince Bilgi İşlem uyarıyı 5 iş günü içinde düzeltir ya da gerekçesiyle kapatır, kapatılmayan uyarı bakım eğilim raporunda değerlendirilir.
4. **Düzeltme ayrı PR ile yapılır** (örn. #137 → PR #139, #138 → PR #159, #149 → PR #150). PR issue'yu kapatır. Regresyon testi aynı PR'dadır ve eski kodda düştüğü gösterilir (TEC.9 §2.1).
4a. **Sınıf taraması (#491):** Düzeltme tek örneği değil sınıfı kapatır. Kayıt kapanmadan önce "Aynı sınıf başka nerede?" bölümüne üç satır yazılır:
   - `Sınıf:` hatanın genel örüntüsü (örnek: "mutasyondan sonra önbellek yalnızca o ekranda yenileniyor");
   - `Tarama:` aynı örüntüyü bütün kodda arayan komut ve sonucu; bulunan açık örnekler aynı PR'da düzeltilir ya da ayrı `[HATA]` kaydı olur;
   - `Kalıcı önlem:` sınıfın yeniden yazılmasını önleyen kural (lint kuralı, ortak kanca veya bileşen, mimari test, CI denetimi). Önlem yoksa nedeni yazılır; yalnızca "yok" yetmez.

   Açılışta "incelenecek" kalabilir. Hatayı kapatan PR'ın izlenebilirlik denetimi bölümü issue gövdesinde ya da yorumunda arar ve üç satır dolmadan geçmez (ADR-0011 §6 A38). Şablonsuz açılan kayıtlara (`main` kırmızı, dal koruma) "Hata kaydı etiketleri" iş akışı açılışta bölümü hatırlatan bir not yazar (B4). Neden: T1'de #357 ve #373'ün düzeltmesi yalnızca o örneği kapattı; aynı sınıf #419 ve #469'da yeniden çıktı (T1 modül sonu denetimi B-13, C-03). T1'in kaçan hatalarının geriye dönük taraması: `kayitlar/2026-12-11-t1-hata-sinif-taramasi.md`.
5. **Kabul adayını etkiliyorsa** yeni aday etiketlenir ve UAT'ye kurulur (TEC.10 §2.2). Örnek: #138 düzeltmesi `v0.2.0-rc.2` ile geldi; `v0.2.0-rc.1`'in yerini aldı (#160). Düzeltme CHANGELOG'un "Düzeltildi" bölümüne yazılır.
6. **Risk niteliğindeyse** risk defterine de işlenir. Örnek: SMTP sertifikası → R-20, sunucu saati → R-21. Şablonun "Risk defteri" alanı bağı kurar: `R-NN`, açılışta bilinmiyorsa "yeni", risk değilse `risk değil — <gerekçe>`. Hatayı kapatan PR'ın denetimi `R-NN` kaydının defterde olduğunu ve issue'yu andığını ister; "yeni" kapanışta kabul edilmez (MAN.4 YAKLAŞIM §2.5, ADR-0011 §6 A39; #489).

### 2.2 `main` kırmızıyken (CONTRIBUTING §1.1)

- `main`'de CI veya API sözleşme denetimi düşerse `main-failure-check.yml` otomatik olarak `[HATA] main kırmızı: …` issue'su açar (`tur:hata`, `oncelik:yuksek`, `surec:TEC.13`). Güvenlik açığı nedeniyle düşen tarama da buna dahildir.
- `main` kırmızıyken yeni özellik birleştirilmez. Düzeltme ayrı PR ile gelir; ilgisiz bir özellik PR'ının içine konmaz.
- Neden, etki ve tekrarı önleyen önlem issue'ya yazılır.

Bu kural, O-2 olayından doğdu: `main` 30.09.2026'da CVE-2026-84782 nedeniyle yaklaşık 21 saat kırmızı kaldı ve düzeltme PR #108'in içinde geldi (`kayitlar/2026-10-04-t3-olay-kayitlari.md`).

### 2.3 Olaylar

Hata olmayan ama sistemi etkileyen olaylar (denetimin çökmesi, klasör kaybı, dış sunucu sertifikası) da kayda geçer. 04.10.2026'dan önceki dört olay geriye dönük olarak `kayitlar/2026-10-04-t3-olay-kayitlari.md`'de (O-1…O-4) tutulur. Bundan sonra olaylar `[HATA]` issue'su olarak açılır. Dal koruma denetimi yapılamazsa `[DÜZELTİCİ]` issue'su otomatik açılır.

### 2.4 Önleyici bakım (her PR'da ve `main`'de)

| Denetim | Nerede | Etki |
|---|---|---|
| .NET paketlerinde bilinen açık | `ci.yml`, `dotnet list package --vulnerable --include-transitive` | Açık varsa CI düşer |
| Ön yüz paketlerinde orta ve üstü açık | `ci.yml`, `npm-audit-gate.mjs --audit-level=moderate` (#149; eşik #393'te yüksekten ortaya indi, `KR-143`; #434'te betiğe taşındı) | Açık varsa CI düşer. .NET kapısı her düzeyde düşer; iki kapı aynı kuralı uygular. Yamasız, kritik olmayan ve yalnızca geliştirme bağımlılığındaki açık için en çok 31 günlük istisna `.github/npm-audit-exceptions.json`'a kararla yazılır (`KR-149`); süresi geçen veya bayat istisna CI'ı düşürür |
| Konteyner imajında kritik ve yüksek açık | `ci.yml`, trivy (yaması olan açıklar) | Açık varsa CI düşer |
| Taban imaj paketleri | Dockerfile'larda derlemede güncelleme (`KR-065`) | Yeni yamalar her derlemede alınır |

CI PR'da ve `main`'e gönderimde çalışır. Ayrıca `main` sağlık taraması zamanlanmış çalışır ve `main`'in son commit'inin doğrulandığını sonradan sınar (#208). Zamanlanmış çalışmanın fiili sıklığı `schedule-frequency.mjs` ile ölçülür: 11.11–11.12.2026'da beklenen 123 çalışmanın 56'sı gerçekleşti (%46), 6 saatlik 123 pencerenin 55'inde çalışma vardı, en uzun ara 28,8 saat oldu. Bu yüzden `main` taraması saatlik zamanlandı ve her CI çalışması bittiğinde de çalışır; atlanan saatlik çalışmalara karşın ara kısa kalır, yoğun dönemde CI bitişleri taramayı tetikler (#492). Ölçüm modül sonu denetiminde yinelenir. Ortam koşulları elle izlenir: UAT sertifikası (runbook §7, R-18), SMTP sertifikası (runbook §10.5, R-20), sunucu saati (runbook §12, R-21).

---

## 3. Roller

| Rol | Sorumluluk |
|---|---|
| **Bilgi İşlem** (Doğuş Uçanok) | Hatayı kaydeder, sınıflandırır, düzeltir ve kapatır; önleyici denetimleri işletir (RACI: A/R) |
| **İK** | UAT ve kabulde bulduğu sorunları bildirir; etkiye ilişkin görüş verir (RACI: C) |
| **Kurum e-posta ve DNS yöneticileri** | SMTP sertifikası ve TLS yenilemesinde dış adımlar |

Tek kişilik düzende hatayı kaydeden, düzelten ve kapatan aynı kişidir (R-05). Düzeltme PR'ı yine inceleme onayından geçer (`KR-096`).

---

## 4. Üretilen bilgi ve biçimi (`PA 2.2 a`)

| Bilgi | Yer | Biçim | Kim |
|---|---|---|---|
| Hata kaydı | GitHub issue (`[HATA]`, `tur:hata`, `surec:TEC.13`) | `03-bug.yml` alanları ve §2.1'deki başlıklar | Bulan; Bilgi İşlem tamamlar |
| `main` kırmızı kaydı | GitHub issue (otomatik) | Çalışma bağlantısı; neden, etki, önlem elle eklenir | `main-failure-check.yml`, Bilgi İşlem |
| Düzeltme | PR (issue'yu kapatır) | Regresyon testiyle | Bilgi İşlem |
| Olay kaydı | `kayitlar/<tarih>-<konu>-olay-kayitlari.md` veya issue | Ne oldu, etki, düzeltme, önlem | Bilgi İşlem |
| Düzeltici faaliyet | GitHub issue (`[DÜZELTİCİ]`) | `05-corrective-action.yml` | Bilgi İşlem, CI |
| Sürüme giren düzeltmeler | `CHANGELOG.md` "Düzeltildi" ve "Güvenlik" | Issue numarasıyla | Bilgi İşlem |
| Ortam riskleri | `MAN.4-risk-yonetimi/risk-kayit-defteri.md` | Risk kaydı | Bilgi İşlem |

---

## 5. Bilginin kontrolü (`PA 2.2 b`)

- **Değişiklik yolu:** Düzeltmeler ve bu belge yalnızca PR ile değişir. Her düzeltme bir issue'ya bağlıdır (CONTRIBUTING §2).
- **İzlenebilirlik:** hata → PR → regresyon testi → sürüm etiketi → CHANGELOG. Etiket kuralı: tüm `[HATA]` kayıtları `surec:TEC.13` ve bir `oncelik:` etiketi taşır. Şablon ve `main-failure-check.yml` etiketleri kendiliğinden koyar; eksik kalırsa `issue-label-check.yml` tamamlar (#393; T1'de dört kayıtta eksikti, YB-09). #137'den önceki kayıtların çoğu `surec:TEC.7` ile açılmıştı; geriye dönük değiştirilmedi.
- **Kayıtların değişmezliği:** Kapanan issue silinmez. Geriye dönük kayıt, olayın o tarihte kaydedilmediğini açıkça yazar (O-1…O-4).
- **Kişisel veri:** Hata kaydına ve ekran görüntüsüne kişisel veri girmez (şablon uyarısı).

---

## 6. Sürecin çıktıları ile bu belgenin eşlemesi

| 33061 çıktısı (TEC.13) | Karşılığı |
|---|---|
| a) Bakım kısıtları belirlenir | `KR-065`, `KR-067`, `KR-098`; runbook §7, §10.5, §12; §2.4 |
| b) Destekleyici sistemler mevcut | Hata şablonu ve etiketleri, CI kapıları, `main-failure-check.yml`, UAT |
| c) Onarılan veya değiştirilen öğeler sağlanır | Düzeltme PR'ları; gerekirse yeni kabul adayı (`rc.N+1`) |
| d) Düzeltici, uyarlayıcı ve iyileştirici değişiklik ihtiyacı raporlanır | `[HATA]`, `[DEĞİŞİKLİK]`, `[DÜZELTİCİ]` issue'ları |
| e) Arıza ve ömür verisi belirlenir | **Yok** (§7) |

---

## 7. Açık noktalar

| Konu | Durum |
|---|---|
| ~~**Hedef çözüm süreleri**~~ | ✅ Kapandı (12.12.2026, `KR-160`, #496): öncelik başına hedef süre §2.1 adım 3'te; süresi aşan kayıt sağlık taramasında uyarı olur. T1 modül sonu denetimi C-09: ürün hatası ortancası 1,9 sa'ten 11,7 sa'e çıkmıştı |
| **Eğilim ve maliyet verisi, bakım raporu** | ⚠️ Kısmen: bakım eğilim raporu her modül sonunda yazılır (#393); ilki `raporlar/2026-11-14-t1-bakim-egilim-raporu.md` (sınıf, kapanma süresi, kök neden ve önlem). Maliyet verisi (harcanan emek) tutulmuyor |
| **Destek modeli** | Açık: üretim için yok; kullanıcı sorunu nasıl bildirir, kim ilk yanıtı verir, mesai dışı ne olur tanımlı değil |
| **Sertifika ve sır süreleri izleme listesi** | Açık (#42): tek bir listede değil; bitiş tarihleri runbook §1 ve risk defterinde (R-18, R-20). Sistem içi uyarı Y4'te gelecek |
| **Zamanlanmış güvenlik taraması** | ✅ Kapandı (10.12.2026, #500): CI her sabah 06:23 TSİ'de `main`'de zamanlanmış çalışır (ADR-0011 §6 B7); NuGet denetimi, ön yüz bağımlılık kapısı ve konteyner taraması (trivy) PR beklemeden yeniden sınanır, düşerse `[HATA] main kırmızı` kaydı açılır. Ayrıca bağımlılıklar için GitHub Dependabot uyarıları açık: yeni yayımlanan bir açık, PR beklemeden depoda uyarı olarak görünür (ör. Dependabot #5; #393). Orta ve üstü bağımlılık açığı CI'ı düşürür (`KR-143`); düşük önemli uyarı CI'ı düşürmez, bakım eğilim raporunda değerlendirilir (düzeltilir veya gerekçesiyle kapatılır). |
| **Müşteri memnuniyeti** | Açık: ölçülmüyor; üretim kullanıcısı yok |

---

## 8. Gözden geçirme

Bu belge her modül sonu süreç denetiminde (MAN.8) ve üretime geçişten önce gözden geçirilir.

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-10-05 | 1.0 | İlk oluşturma (#130) | Bilgi İşlem |
| 2026-11-14 | 1.1 | §2 zamanlanmış `main` sağlık taraması (#208); §7 Dependabot uyarıları (T1 geliştirme sonu denetimi YB-06; #392) | Bilgi İşlem |
| 2026-11-14 | 1.2 | §2 öncelik kuralı iş akışında ve npm kapısı orta ve üstü (`KR-143`); §5 etiket kuralı; §7 eğilim raporu ve düşük önemli uyarı kuralı (T1 geliştirme sonu denetimi YB-07, YB-08, YB-09; #393) | Bilgi İşlem |
| 2026-11-18 | 1.3 | §2 ön yüz bağımlılık kapısı: süreli istisna (`KR-149`, #434) | Bilgi İşlem |
| 2026-11-20 | 1.4 | §7: durum hücreleri MAN.6 YAKLAŞIM §2.4 biçimine getirildi (#408); sertifika listesi #42'ye bağlandı | Bilgi İşlem |
| 2026-12-10 | 1.5 | §7 zamanlanmış güvenlik taraması kapandı: CI her sabah `main`'de çalışır (#500) | Bilgi İşlem |
| 2026-12-11 | 1.6 | §2.1 4a sınıf taraması: hata şablonunda "Aynı sınıf başka nerede?", kapanışta CI denetimi (A38), şablonsuz kayda not (B4); T1 geriye dönük taraması (T1 modül sonu denetimi B-13, C-03; #491) | Bilgi İşlem |
| 2026-12-11 | 1.7 | §2.1 adım 6: şablonda "Risk defteri" alanı, kapanışta CI denetimi (A39) (T1 modül sonu denetimi A-03, #489) | Bilgi İşlem |
| 2026-12-11 | 1.8 | §2.4: sağlık taramasının ölçülen sıklığı (%46, en uzun ara 28,8 sa) ve ek tetikleyiciler: saatlik, her CI bitişi (T1 modül sonu denetimi C-06, #492) | Bilgi İşlem |
| 2026-12-12 | 1.9 | §2.1: öncelik başına hedef çözüm süresi ve tarama (`KR-160`); Dependabot uyarısının kayda dönüşme yolu; §7 hedef süreler kapandı (T1 modül sonu denetimi C-09, #496) | Bilgi İşlem |
