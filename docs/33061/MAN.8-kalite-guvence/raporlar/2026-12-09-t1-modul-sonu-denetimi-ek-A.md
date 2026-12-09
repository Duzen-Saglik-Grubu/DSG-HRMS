# 33061 T1 Modül Sonu Süreç Denetimi — Bulgular A (MAN.1, MAN.2, MAN.4, MAN.5, MAN.6)

**Değerlendirme tarihi:** 2026-12-09
**Son güncelleme:** 2026-12-09
**Dönem:** T1 geliştirme sonu denetimi (12.11.2026, `main` @ `388da21`) sonrası → bugün (`main` @ `a6ae09b`). 48 commit, 48 birleşmiş PR (#396–#482). Kapsam: düzeltici işler #386–#395, kabul hazırlığı (#388, #397, #398, #399), `v0.3.0-rc.1` (18.11, `42d62bf`), iki kabul ertelemesi (`KR-151`, `KR-152`), TLS yenilemesi (01.12, #386), UAT izin listesi ayrışması (07.12, #477), T1 kabulü (08.12, `KR-153`, PR #482), `v0.3.0` etiketi (09.12, `42d62bf`), `main` doğrulanmadı olayları (#478–#480, #483, #484).
**Dayanak:** TS ISO/IEC TS 33061 Madde 5.4.2, 5.4.3, 5.4.5, 5.4.6, 5.4.7 · TS ISO/IEC 33020 Madde 5.2.4 (PA 1.1, PA 2.1 a–g, PA 2.2 a–e), 5.3 ölçek
**Yöntem:**
- Öz değerlendirme; dereceler teşhistir. Salt okuma. Kaynaklar: depo (`a6ae09b` sürümleri), `git log`/`git show`/`git tag -n2`, `gh issue/pr/run/api`.
- Bu ek için UAT'ye bağlanılmadı; sunucu bilgisi yalnızca depodaki kayıtlardan (dağıtım kaydı, `v0.3.0-rc.1` konfigürasyon denetimi, issue yorumları) alındı. LOGO'ya bağlanılmadı. Sır dosyası açılmadı.
- Bilgi kayıt defterinin depo dışı konumlarla karşılaştırması (`KR-101`) bu ekte yapılmadı; sonucu: **Konfigürasyon denetimi 2026-12-09 B-bölümü** (`MAN.5-konfigurasyon-yonetimi/raporlar/2026-12-09-t1-konfigurasyon-denetimi.md`).
- "Planlandı" ve "yapılacak" kanıt sayılmadı. Ölçek: N · P · L · F; `−/+` 00-OLGUNLUK §2.
- Sayılar komutla hesaplandı (§9).

> **Bekleyen, kanıt sayılmayanlar (09.12.2026):** #485 PR'ında üretilecek belgeler dereceye kanıt sayılmadı:
> - durum raporu 4 ve aylık risk gözden geçirmesi (`KR-101`; durum raporu 3 §7'ye göre sınır "T1 kabulünde veya en geç 12.12.2026");
> - T1 kapanış gözden geçirmesi (G4) ve alınan dersler (sürüm kontrol listesi §C3);
> - T1 modül sonu konfigürasyon denetimi (§C2) ve bu denetim (§C1);
> - RACI yetkinlik tablosunun modül kapanışı gözden geçirmesi (RACI §4.2) ve öz değerlendirme tablosu.
> - Çalışma ağacında bu PR için yapılmış değişiklikler (öğe listesi 1.15, bilgi defteri 1.18) değerlendirilmedi.

---

## 0. Ortak gözlemler

| # | Gözlem | Kanıt |
|---|---|---|
| O-1 | **CI'a bağlanan disiplin sürdü.** 48 PR'ın 48'inde onay yorumu birleştirmeden önce; 48'inin 48'inde `tur:`, `surec:` ve milestone var. 12.11'den bu yana açılan 53 issue'nun 52'sinde `oncelik:` var (eksik: #428, `[GEREKSİNİM]`). Dal Koruma Denetimi 48 commit'in 47'sinde `success`; `261aef6`'da çalışma başlatılamadı (`startup_failure`, #480) ve commit ardılı `a6ae09b` ile doğrulandı. | `gh pr list --json comments,labels,milestone`; `gh run list --workflow branch-protection-check.yml` |
| O-2 | **Yönetim çıktıları bu kez dönem içinde güncellendi.** Proje planı 4 revizyon (0.3.2–0.3.5), risk defteri 9 sürüm (1.16–1.24), konfigürasyon öğe listesi 10 sürüm (1.5–1.14), bilgi kayıt defteri 5 sürüm (1.13–1.17), karar defterine 15 kayıt (`KR-139`…`KR-153`). 12.11'deki O-3 ("plan seti güncellenmedi") tersine döndü. | `git log 388da21..a6ae09b -- <dosya>` |
| O-3 | **Üst Yönetim arayüzü iki aydır işlemiyor.** Üst Yönetim rolüyle verilmiş son karar `KR-103` (09.10). Durum raporu 2'nin (13.10) iletim kaydı yok; durum raporu 3 (12.11) Üst Yönetim'e iletilmedi, §6'daki dört karar konusunu ertesi gün Bilgi İşlem karara bağladı (`KR-139`) ve iletim durum raporu 4'e bırakıldı. | Durum raporu 3 §6 ve "İletim kaydı"; `KR-139` "Karar veren" sütunu |
| O-4 | **Aşınma sunucuda sürüyor; her olay kendi maddesiyle kapanıyor.** Dönemde sunucuda elle yapılan üç işlemde yazılı adım gerçekleşmedi: 13.11 sır kopyası karşılaştırılmadan silindi (#386); 01.12 runbook §7.2 adım 5 gerçekleşmedi, yenilenen sertifika nginx'e kopyalanmadı (#386); 07.12 `docker restart` çalışan izin listesini ortam dosyasından ayırdı (#477; #423'ün tekrarı). Her birine ayrı bir kural eklendi (betik denetimi, `certbot` CI kuralı, sağlık ucu önerisi); kurulum dışındaki elle işlemleri doğrulayan ortak bir adım yok. | #386 yorumları (13.11, 01.12), #477, #423 |
| O-5 | **Yönetim süreçlerine iş yine yalnızca denetimde açılıyor.** 12.11'den sonra açılan issue'lardan `surec:MAN.1` veya `surec:MAN.4` taşıyan yok; `surec:MAN.2` yalnızca #485 (bu denetim). Kabul ertelemeleri TEC.11 işleri (#458, #475) olarak yürüdü. MAN.5 (#391, #438, #450, #451, #463) ve MAN.6 (#392, #408) iş üretti. | `gh issue list --search "created:>=2026-11-12"` |

---

## 1. MAN.1 — Proje Planlama

**Amaç (özet):** Etkili ve uygulanabilir planlar üretmek; planlar proje boyunca **düzenli revize edilir**.

### 1.1 Çıktılar (PA 1.1)

| Çıktı | Kanıt | Derece |
|---|---|---|
| **a)** Hedefler ve planlar tanımlanır | Plan dönem içinde dört kez revize edildi: 0.3.2 (13.11, T1 kabul hedefi 16–20.11, sıradaki modül T2, `KR-139`, #388), 0.3.3 (20.11, `KR-151`), 0.3.4 (07.12, `KR-152`), 0.3.5 (08.12, `KR-153`). §5.2 bugün gerçekle uyumlu. **Zayıflık:** 23–27.11 haftası geçtikten sonra plan 10 gün (28.11–07.12) geçmiş bir haftayı hedef gösterdi; kayma 07.12'de kaydedildi (#475). 0.3.2, kabul haftası değişikliğinin "takvim revizyonu sayılmadığı" kuralını Bilgi İşlem'in kendi revizyonuyla koydu; RACI §3.2'de takvimin A'sı Üst Yönetim'dir. | **L+** |
| **b)** Roller, sorumluluklar, yetkiler | Kabulde RACI uygulandı: kabul eden İK'dan sorumlu Yönetim Kurulu Üyesi (`KR-153`, kabul formu). **Uygulanmayan:** `KR-139` RACI §3.2'nin üç satırında A olmayan rolce verildi: (7) sıradaki modül T2 (modül önceliklendirmesi, A = İK); (1) ve (4) üretim altyapısının tarihi ve bütçe (kaynak tahsisi, A = Üst Yönetim); (2) R-09'un 6'dan 3'e düşürülüp aynı kişi tarafından kabulü (puanı ≥ 6 riskin kabulü, A = Üst Yönetim). Karar kaydı bunu açıkça yazıyor ("Puanı düşüren değerlendirme ile kabulü aynı kişi yaptı"). Değişiklik taleplerinde İK onayı üç kez "sözlü, Doğuş Uçanok bildirdi" (`KR-146`…`KR-148`; TEC.2 için Ek B). | **L−** |
| **c)** Kaynaklar talep edilir ve taahhüt edilir | `KR-139`: üretim altyapısı "proje bittiğinde", hedef tarih yok; bütçe oluşturulmaz. Kararlar kayda geçti (12.11'deki "cevap yok" durumu bitti), ama Üst Yönetim'in taahhüdü değil (b). UAT kaynağı dönemde yeterli kaldı: disk sorunu (A8 D-21) ertesi gün kalıcı önlemle giderildi (#450). | **L−** |
| **d)** Planlar yürürlüğe konur | Kabul aşaması planlandı ve uygulandı: doğrulama raporu ve G2 (#397, #437), kabul planı (#398), Bilgi İşlem provası (15.11), İK ön denemesi (17.11), `v0.3.0-rc.1` (#399), kabul (08.12). `A0` milestone'u 14.11'de kapandı. | **F** |

**PA 1.1 = L** (12.11: L). **Aynı bant, farklı engel.** Plan artık işi izliyor (12.11'in ana bulgusu giderildi); bu kez engel yetki: üç kaynak ve öncelik kararı RACI'deki A rolüne gitmedi.

### 1.2 Temel uygulamalar

- **BP1:** ✔ BP1.4 WBS (değişiklik gerekmedi; 3.T2 sırada); ✔ BP1.5 süreçler (YAKLAŞIM'lar #392 ile güncel).
- **BP2:** ◐ BP2.1 takvim (kabul haftası; proje takvimi yok, R-15); ✔ BP2.2 kapılar (G2, G3); ✘ BP2.3 bütçe (Bilgi İşlem kararıyla yok); ✔ BP2.4 roller.
- **BP3:** ✔ BP3.1 onay (0.3, 09.10); ✘ BP3.2 kaynak taahhüdü Üst Yönetim'den değil; ✔ BP3.3 uygulama.

### 1.3 PA 2.1 / PA 2.2

| Öznitelik | Derece | Gerekçe |
|---|---|---|
| PA 2.1 | **L** (12.11: L) | **(a)** Revizyon tetikleyicileri işledi ✔; G4 tetikleyicisi bu PR'da. **(c)** Plan dönem içinde ayarlandı ✔; ikinci kayma 10 gün geç ✘. **(d)** RACI §3.2 `KR-139`'da uygulanmadı ✘. **(e)** Kaynak kararı Üst Yönetim'siz. **(f)** Yetkinlik tablosu (RACI §4.1) 06.10'dan beri aynı; T1'in getirdiği alanlar (alan şifreleme ve anahtar döndürme ADR-0020, PDF ADR-0023, yük testi) tabloda yok; modül kapanışında güncellenmesi bekleniyor. **(g)** Üst Yönetim arayüzü işlemedi (O-3). |
| PA 2.2 | **L** (12.11: L) | **(a)/(b)** YAKLAŞIM ✔. **(c)** Plan başlığı "Sürüm 0.3", geçmiş 0.3.5'te (A-07); YAKLAŞIM §7 #1 "Üst Yönetim kararıyla ayrı bütçe oluşturulmadı (`KR-139`)" diyor, oysa `KR-139`'u Bilgi İşlem verdi (A-06). **(d)** PR onayı 48/48 ✔. **(e)** ✔. |

### 1.4 12.11 bulgularının durumu

| 12.11 bulgusu | Durum |
|---|---|
| A-06 plan T1 için revize edilmedi | ✅ Plan 0.3.2–0.3.5 dönem içinde; T1 hedefi ve sıradaki modül kayıtlı. ⚠️ İkinci kayma 10 gün geç işlendi (→ A-02) |
| A-02 (MAN.1 payı) Üst Yönetim kararı | ⚠️ Karar kayda geçti ama Bilgi İşlem'ce (`KR-139`) (→ A-01) |
| A-14 `A0` milestone; bütçe | ✅ `A0` 14.11.2026'da kapandı. ⚠️ Bütçe kararı Bilgi İşlem'in (→ A-01) |
| A-15 `oncelik:` CI dışında | ✅ Etiket denetimi var; 53 issue'nun 52'si etiketli (#428 eksik) |

---

## 2. MAN.2 — Proje Değerlendirme ve Kontrol

**Amaç (özet):** Planların uyumunu ve uygulanabilirliğini değerlendirmek; durumu belirlemek; sapmaları düzeltmek. **Dönemsel olarak ve önemli olaylarda.**

### 2.1 Çıktılar (PA 1.1)

| Çıktı | Kanıt | Derece |
|---|---|---|
| **a)** Performans ölçütleri veya değerlendirme sonuçları | K1–K6 durum raporu 3 §3'te ilk kez ölçüldü (12.11). KPÖ-PERS-1, 2, 5 kabul adayında yeniden ölçüldü (p95 0,133 / 0,049 / 0,194 sn; #449). Dönem içinde ara ölçüm yok (kural gerektirmiyor, `KR-111`); plan §8.1 ölçütlerinin hedef değeri hâlâ yok (YAKLAŞIM §8 #2). | **L** |
| **b)** Rol ve sorumluluk yeterliliği | Durum raporu 3 §4 "Rol ve kaynak yeterliliği" yazıldı: R-05, İK zamanı, UAT, bağımsız inceleme. 12.11'deki eksik giderildi. | **L** |
| **c)** Kaynak yeterliliği | UAT disk tükenmesi A8'de bulundu (D-21, 18.11; "7–8 günde biter"), #450 ile ertesi gün kalıcı önlemle giderildi. İK'nın kabul için zaman ayıramaması (plan varsayımı PV1) iki ertelemeye yol açtı; yeterlilik değerlendirmesi yapılmadı (A-02). | **L** |
| **d)** Teknik ilerleme gözden geçirmeleri | Doğrulama raporu ve G2 (#397), aday için G2 yeniden (#437); Bilgi İşlem provası (15.11; 46 uygun, 2 farklı, 2 değişiklik talebi); İK ön denemesi (17.11); A8 konfigürasyon denetimi (18.11, `MAN.5-…/raporlar/2026-11-18-v0.3.0-rc.1-konfigurasyon-denetimi.md`); canlı geri dönüş provası (A6.1, `TEC.10-…/kayitlar/2026-11-18-uat-geri-donus-sinamasi.md`); kabul (08.12). | **F** |
| **e)** Sapmalar incelenir | Dönemde 28 `[HATA]`/`[DÜZELTİCİ]` kaydı açıldı; 27'si kök nedenle kapandı, #477 açık. **Zayıflık:** kabul takviminin iki kayması yalnızca "İK oturumu yapamıyor" / "İK'nın yoğunluğu" gerekçesiyle kaydedildi (`KR-151`, `KR-152`); etkisi (T1 çevrimi 50 gün; T3'te 20) ve PV1'in yanlış çıkması incelenmedi. İkinci kayma, haftanın bitişinden (27.11) 10 gün sonra kayda geçti (#475). | **L** |
| **f)** Paydaşlar bilgilendirilir | **İK:** kabul planı, katılımcı notu, belge seti (A10, #459), kabul oturumu ✔. **Üst Yönetim:** durum raporu 2 (13.10) iletim kaydı yok; durum raporu 3 iletilmedi ve §6'da Üst Yönetim'den istenen dört karar Bilgi İşlem'ce verildi; iletim "durum raporu 4 ile" ertelendi. 08.12 kabul oturumunda planı onaylayan Yönetim Kurulu Üyesi vardı; raporun o gün sunulduğuna dair kayıt yok. | **P+** |
| **g)** Düzeltici faaliyet | #386–#395'in 10'u kapandı; kapanma süresi medyan 1,70 gün, en uzun 19,01 gün (#386, TLS adımı plana göre 01.12'yi bekledi). Dönem olayları issue'ya döndü (O-1). | **F** |
| **h)** Yeniden planlama | Plan dönem içinde dört kez yeniden planlandı (`KR-139`, `KR-151`, `KR-152`, `KR-153`). R-15 ve PV1 yeniden değerlendirilmedi. | **L+** |
| **i)** Geçiş yetkisi | G2 aday için yeniden kayıtlı (#437); G3 `KR-153` (kabul formu, kabul raporu). G4 bu PR'da. | **F** |
| **j)** Hedefler başarılır | T1 koşulsuz kabul edildi: 13/13 senaryo, 45/45 paydaş gereksinimi, 80/80 SYG doğrulandı, kabulde `[HATA]` kaydı yok (`KR-153`, PR #482). T3 alınan dersi D-01 (İK denemesi ve Bilgi İşlem provası adaydan önce) uygulandı. | **F** |

**PA 1.1 = L+** (12.11: L). **İyileşme.** Teknik kontrol ve kabul tam işledi; Üst Yönetim'e raporlama işlemedi.

### 2.2 `KR-101` sıklığı

| Kural | Uygulama |
|---|---|
| Durum raporu: her modül kapanışında, en geç ayda bir | Rapor 3: 12.11 (#396, sınır 13.11 ✔). Rapor 4 sınırı: T1 kabulü (08.12) veya en geç 12.12.2026 (rapor 3 §7). Dönemde (27 gün) rapor yok; kural henüz çiğnenmedi. |
| Rapor Üst Yönetim'e iletilir; iletim tarihi ve alıcı rapora yazılır (MAN.2 YAKLAŞIM §2.5) | Rapor 2: iletim kaydı yok. Rapor 3: "iletim … durum raporu 4 ile". **Kural iki raporda uygulanmadı.** Kuralı denetleyen otomatik kontrol yok; kural denetim envanteri (#466) yalnızca CONTRIBUTING kurallarını kapsıyor. |
| Rapor, risk gözden geçirmesiyle birlikte | Son dönemsel gözden geçirme 13.11 (defter 1.17); sınır 13.12. |

### 2.3 PA 2.1 / PA 2.2

| Öznitelik | Derece | Gerekçe |
|---|---|---|
| PA 2.1 | **L** (12.11: L) | **(a)** K1–K6 hedefli ✔. **(c)** Teknik izleme sürekli ✔; takvim izlemesi 10 gün gecikti ✘. **(d)** Karar yetkisi `KR-139`'da RACI dışında ✘. **(e)** Ölçütler hâlâ elle derleniyor (YAKLAŞIM §8 #6). **(g)** Üst Yönetim arayüzü iki rapordur işlemiyor ✘. |
| PA 2.2 | **L+** (12.11: L) | **(a)/(b)** ✔. **(c)** Rapor 3'te yeterlilik başlığı ve iletim satırı var ✔; YAKLAŞIM §2 ve §2.5 bayatlıkları giderildi (#392), §8 durumları CI'da (#408) ✔. **(e)** Rapor depoda ✔; iletimin kendisi yok. |

### 2.4 12.11 bulgularının durumu

| 12.11 bulgusu | Durum |
|---|---|
| A-02 durum raporu 3 ve Üst Yönetim kararı (sınır 13.11) | ⚠️ Rapor 12.11'de yazıldı ✔; Üst Yönetim kararı yerine `KR-139` (→ A-01) |
| A-09 yeterlilik başlığı ve iletim satırı | ⚠️ Başlık ve satır var ✔; iletim yapılmadı (→ A-01) |
| A-13 (MAN.2 payı) YAKLAŞIM §2 bayatlığı | ✅ #392 (14.11); §8 biçimi #408 |
| A-05 (MAN.2 payı) ölçütlerin otomatik derlenmesi | ❌ Açık (YAKLAŞIM §8 #6) |

---

## 3. MAN.4 — Risk Yönetimi

**Amaç (özet):** Riskleri **sürekli** belirlemek, analiz etmek, ele almak ve izlemek.

### 3.1 Çıktılar (PA 1.1)

| Çıktı | Kanıt | Derece |
|---|---|---|
| **a)** Riskler belirlenir | Dönem içinde deftere yeni risk girmedi (R-32 12.11 denetiminden). **Olay tetikleyicisinin işlemediği olaylar** (YAKLAŞIM §2.5 "risk niteliğinde olay"): UAT diskinin tükenmesi (A8 B-1 "Yüksek", "UAT durur"; #450); çalışan izin listesinin ortam dosyasından ayrışması, iki kez (#423, #477); kabul oturumunun iki kez ertelenmesi (`KR-151`, `KR-152`; plan PV1); `main`'in 38 saat doğrulanmaması (#478–#480; R-28'in tespit önleminin çalıştığına kanıt). | **L−** |
| **b)** Riskler analiz edilir | R-09 yeni gerekçeyle yeniden puanlandı (3/2/6 → 3/1/3, `KR-139`); R-18 yeni bitişle (01.03.2027) ve sapmayla güncellendi; R-29 üç yeni olayla (#434, #443, #473). **Güncellenmeyen:** R-15 (çevrim 50 gün; PV1 yanlış çıktı); R-03 (PİN-01 5/5, `KR-153`); R-25 (izin listesi 29 → 37 alıcı, 07.12). | **L** |
| **c)** Ele alma seçenekleri | R-29 için süreli istisna kuralı (`KR-149`) tasarlandı ve ilk kullanımda sınandı (#443). R-09: puanı düşüren değerlendirme ve kabul aynı kişide; puan 6 olsaydı kabul Üst Yönetim'in olacaktı (`KR-139` gerekçesi). YAKLAŞIM §2.4'te yeniden puanlama ile kabulün ayrılması kuralı yok. | **L** |
| **d)** Önlem uygulanır | **Uygulanan ve etkili:** R-30 önlem 5 (betik `secrets/`'te başka dosya görürse durur) beş kurulumda çalıştı (16.11–18.11, dağıtım kaydı A6 sütunu); R-18 yenileme 01.12'de, bitişten 15 gün önce; R-29 önlem 5 (#434, #443); R-04 önlem 4 (#387), R-23 önlem 5 (`KR-140`). **Sapmalı:** R-30 önlem 4 (kopya karşılaştırılmadan silindi; #386 13.11 yorumu); R-18 yenilemesinde runbook adım 5 gerçekleşmedi, kanca elle çalıştırıldı, CI kuralı eklendi (#386 01.12 yorumu). | **L+** |
| **e)** Riskler değerlendirilir | Defter dönemde 9 sürüm aldı (1.16–1.24); dönemsel gözden geçirme 13.11 (`KR-101` sınırı 13.12). Son kayıt 01.12; 07.12–09.12 olayları (#477, #478–#484, kabul) deftere işlenmedi. | **L+** |

**PA 1.1 = L** (12.11: L). **Aynı bant.** Önlemlerin uygulanması ve izlenmesi güçlendi; yeni risklerin olaylardan belirlenmesi seçici kaldı.

### 3.2 Risk defterinin gerçeklikle karşılaştırılması (09.12.2026, defter 1.24)

| Risk | Defterde | Gerçek | Güncel mi? |
|---|---|---|---|
| R-09 | 3/1/3, Kabul edildi (Bilgi İşlem, `KR-139`); "Üst Yönetim'e durum raporu 4 ile bilgi verilir" | Üst Yönetim bilgilendirilmedi | ⚠️ Kabul yetkisi (A-01) |
| R-15 | 3/2/6, Açık; önlem 3 "her modül kapanışında hız ölçülür" | T1 gereksinim onayı → kabul 50 gün (19.10 → 08.12); 20 günü aday sonrası kabul beklemesi | ❌ Yeniden analiz edilmeli |
| R-18 | 3/3/9; yenilendi, bitiş 01.03.2027; pencere 30.01.2027 | Depodaki kayıtlarla uyumlu (#386, KÖ-31) | ✔ |
| R-25 | Önlem 1: izin listesi kabul katılımcılarıyla sınırlı | 07.12'de 4 e-posta ve 4 telefon eklendi, 37 alıcı; çalışan liste 07.12'ye kadar dosyadan ayrıydı (#477) | ⚠️ Ayrışma ve sayı işlenmeli |
| R-28 | Açık; gerçekleşenler (a)–(c) | 07.12 `startup_failure` sağlık taramasıyla ≈6,7 saatte yakalandı (#478–#480); kuyrukta kalan çalışmanın elle iptali iki yeni kayıt üretti (#483, #484) | ⚠️ Etkinlik kanıtı ve ders işlenmeli |
| R-30 | Açık; önlem 4 (karşılaştırmasız silme) ve 5 (betik durur) | Betik 5 kurulumda denetledi; kurulumlar arasında (18.11'den beri kurulum yok) denetim yok | ⚠️ Tespit yalnızca kurulumda (A-04) |
| — | UAT diski | %50 → %72 (12–18.11), #450 ile önlem; defterde kayıt veya "risk değil" gerekçesi yok | ❌ Kayıt veya gerekçe |

### 3.3 PA 2.1 / PA 2.2

| Öznitelik | Derece | Gerekçe |
|---|---|---|
| PA 2.1 | **L** (12.11: L) | **(a)** YAKLAŞIM ✔. **(c)** Önlem etkinliği izleniyor ✔ (R-30, R-29); olay tetikleyicisi seçici ✘ (§3.1 a). **(d)** Kabul yetkisi `KR-139`'da RACI dışı ✘. **(g)** Risk profili 13.10'dan beri Üst Yönetim'e ulaşmadı (O-3). |
| PA 2.2 | **L** (12.11: L) | Defter başlığı ve geçmişi tutarlı ✔. YAKLAŞIM §2.1 "32 kayıt (R-01…R-30): 10 açık, 11 izlenen, 3 kabul" diyor; defter R-32'ye kadar ve 13.11'den beri 4 kabul edilmiş risk sayıyor (A-06). |

### 3.4 12.11 bulgularının durumu

| 12.11 bulgusu | Durum |
|---|---|
| A-07 risk defteri bayat (R-09, R-18, R-24, R-30, R-31) | ✅ Defter 1.16 ve 1.17 (12–13.11); R-18 yenilemesi 1.24 |
| A-02 (MAN.4 payı) R-09 ve aylık gözden geçirme | ⚠️ 13.11'de yapıldı; kabul Bilgi İşlem'de (→ A-01) |
| A-13 (MAN.4 payı) YAKLAŞIM "30 kayıt" | ⚠️ #392 ile 32'ye çıktı ama aralık ve durum sayıları yanlış yazıldı (→ A-06) |

---

## 4. MAN.5 — Konfigürasyon Yönetimi

**Amaç (özet):** Sistem öğelerini ve konfigürasyonları yönetmek; ürün ile konfigürasyon tanımının tutarlılığını sağlamak.

> Madde madde sonuçlar: `MAN.5-…/raporlar/2026-11-18-v0.3.0-rc.1-konfigurasyon-denetimi.md` (A8) ve Konfigürasyon denetimi 2026-12-09 (bu PR, kanıt sayılmadı).

### 4.1 Çıktılar (PA 1.1)

| Çıktı | Kanıt | Derece |
|---|---|---|
| **a)** Öğeler belirlenir ve yönetilir | Öğe listesi dönemde 10 sürüm aldı (1.5–1.14); 12.11'de eksik olanlar (`docker/postgres/`, `uat-ik-rolu-ata.sh`, `hrms_app`, anahtar yuvaları, `/opt/acme/`) 14.11'de, yeni öğeler (`rollback-uat.sh`, `tools/load-test/`, `npm-audit-exceptions.json`, imaj saklama kuralı) oluştuğu gün veya ertesi gün girdi. **Eksik:** runbook'taki "Certbot sertifikaları" `/etc/letsencrypt/` (yenileme yapılandırması `renewal/*.conf` dahil) ve sunucudaki dağıtım kancası `/usr/local/sbin/dsg-renew-tls.sh` KÖ-13 ve KÖ-31'de yok; 01.12 sapmasının kaynağı tam bu yapılandırma dosyasıydı (A-05). | **L+** |
| **b)** Baseline'lar oluşturulur | `v0.3.0-rc.1` (18.11) ve `v0.3.0` (09.12) açıklamalı etiketleri aynı commit'te (`42d62bf`); CHANGELOG `[0.3.0-rc.1]`, `[0.3.0]`; kabul edilen commit baseline (`KR-097`, `KR-153`). UAT'de yeniden kurulum gerekmedi; not dağıtım kaydında. | **F** |
| **c)** Değişiklikler kontrol edilir | 48/48 PR onaylı ve birleştirmeden önce; Dal Koruma Denetimi 47/48 commit (O-1). **Kontrol dışı:** sunucuda üç elle işlemde yazılı adım gerçekleşmedi (O-4). Ortam dosyası iki kez (15.11, 07.12) elle değişti ve çalışan kapsayıcıya uygulanmadı (#423, #477). | **L** |
| **d)** Durum bilgisi erişilebilir | A8: dağıtım kaydı 12/12 satırda zaman, sürüm, commit aynı; "Dağıtan" farkı (D-02) #451 ile tek kaynağa bağlandı. `VERSION`, imaj etiketleri, 38/38 migration tutarlı (D-03…D-05). Dağıtım kaydı tablosu tek parça, notlar üstte. | **F** |
| **e)** Denetimler tamamlanır | A8 tam denetimi son adayda yapıldı; Yüksek bulgu (disk) ertesi gün kalıcı önlemle giderildi (#450). A6 betikle beş kurulumda kayda geçti. **Kapsam dışı:** kurulum dışındaki elle işlemlerden sonra A6 çalışmıyor; 07.12 ayrışması elle karşılaştırmayla bulundu (#477). | **L+** |
| **f)** Sürümler ve teslimler kontrol edilir | Sürüm kontrol listesi §A'nın 11 adımı ve A6.1 `v0.3.0-rc.1` için tek tek izlendi (#399 20.11 yorumu); §B1–B3 PR #482 ve #481 09.12 yorumu. **Farklar (kayıtlı):** aday, etiketin değil `main`'in düzeltilmiş kurulum betiğiyle kuruldu (#441; dağıtım kaydı notu); A11'de yerel ortam adayın değil `main`'in commit'inde (`db46eaf`; #399 yorumu) (A-10). | **F** |

**PA 1.1 = L+** (12.11: L). **İyileşme.** Depo ve kurulum tarafı tam; sunucuda kurulum dışında yapılan elle işlemler hâlâ kontrol dışında.

### 4.2 Sürüm kontrol listesi izi (`v0.3.0-rc.1`, `v0.3.0`)

| Adım | İz |
|---|---|
| A1 | PR #440 (`42d62bf`, 18.11) |
| A2 | Doğrulama raporu 2.0 (#437), 2.1 (#449); G2 yeniden |
| A3 | `42d62bf`: CI, Dal Koruma Denetimi, API sözleşme denetimi başarılı (#399 yorumu) |
| A4 | `git tag -n2`: `v0.3.0-rc.1 - T1 Personel Yonetimi kabul adayi`, 18.11.2026 17:55 (+03) |
| A5–A6 | Dağıtım kaydı 18.11 15:05 ve 19:05 UTC, A6 ✓ |
| A6.1 | Dağıtım kaydı 19:01 "(geri dönüş)"; `2026-11-18-uat-geri-donus-sinamasi.md` |
| A7 | `TEC.9-…/kayitlar/2026-11-18-v0.3.0-rc.1-ci-kanit-ozeti.md` |
| A8 | `MAN.5-…/raporlar/2026-11-18-v0.3.0-rc.1-konfigurasyon-denetimi.md` (#452) |
| A9 | PR #449 |
| A10 | Masaüstü İK seti 20.11'de yeniden üretildi (#399 yorumu; depo dışı) |
| A11 | Yerel ortam `main`'den (`db46eaf`) — aday commit'inden değil (A-10) |
| B1 | PR #482: kabul formu kaydı ve SHA-256 özetli kopya, kabul raporu, matris, `KR-153`, bilgi defteri 1.17, CHANGELOG `[0.3.0]` |
| B2 | `v0.3.0` → `42d62bf`, 09.12.2026 12:40 (+03), PR #482 birleşmesinden (12:36) sonra |
| B3 | Açık T1 `[GEREKSİNİM]` issue'su yok; T1 #239 ve PG-PERS ile izlendi (#481 09.12 yorumu) |

### 4.3 PA 2.1 / PA 2.2

| Öznitelik | Derece | Gerekçe |
|---|---|---|
| PA 2.1 | **L+** (12.11: L) | **(a)** Hedef yazılı ✔. **(c)** A6 her kurulumda betikle (`KR-142`), yalnızca CI'ı başarılı commit kurulur (`KR-150`) ✔; elle işlemler plan dışı ✘. **(e)** Kurulum ve geri dönüş betikleri sınandı; dört betik hatası kurulum sırasında bulundu ve en geç ertesi gün giderildi (#430, #441, #444, #446). |
| PA 2.2 | **L** (12.11: L−) | **(c)** Öğe listesi dönem içinde güncel ✔; TLS yenileme öğeleri eksik ✘ (A-05). Örnek ortam dosyaları CI'da (#391) ✔. **(d)** ✔. **(e)** ✔. |

### 4.4 12.11 bulgularının durumu

| 12.11 bulgusu | Durum |
|---|---|
| A-01 (MAN.5 payı) betik `secrets/`'i denetlesin | ✅ #391; betik durur; 5 kurulumda geçti |
| A-03 etiketsiz kurulum kuralı | ✅ `KR-142`; 16.11 ve 17.11 etiketsiz kurulumlarında A6 ✓ |
| A-04 örnek ortam dosyaları | ✅ `env-example-check.mjs` CI'da; A8 D-07: iki örnek dosya (25 ve 27 değişken) compose ile birebir |
| A-05 sentetik birim | ✅ UAT ve yerelde sahipsiz birim 0 (A8 D-15, D-18) |
| A-08 öğe listesi | ✅ 1.5–1.6 (14.11); ⚠️ TLS yenileme öğeleri (→ A-05) |
| A-11 bekleyen yeniden başlatma | ✅ 13.11, çekirdek `7.0.0-43` (A8 D-14); İK'ya duyurulmadı (#386 adımı; A-11) |
| A-12 yerel imaj etiketi | ✅ A8 D-18 |
| A-16 dağıtım kaydı tablosu | ✅ Tek parça; notlar üstte |

---

## 5. MAN.6 — Bilgi Yönetimi

**Amaç (özet):** Bilgiyi üretmek, doğrulamak, **saklamak, yaymak ve imha etmek**.

> Depo dışı konumların karşılaştırması bu ekte yapılmadı: Konfigürasyon denetimi 2026-12-09 B-bölümü. Aşağıdaki dereceler yalnızca depodaki defterin dönem içindeki güncelliğine dayanır; B-bölümü kayıt dışı **Gizli** bir küme bulursa (a) ve PA 1.1 bir kademe düşer.

### 5.1 Çıktılar (PA 1.1)

| Çıktı | Kanıt | Derece |
|---|---|---|
| **a)** Yönetilecek bilgi belirlenir | Defter dönemde 5 sürüm aldı ve yeni kümeler oluştuğu gün veya ertesi gün girdi: BK-13'e kurulum öncesi otomatik kopya (15.11, `KR-144`); BK-32 T1 İK inceleme seti (15.11); BK-33 prova listesi (prova 15.11, kayıt 16.11); BK-24 T1 kabul formu (08.12, PR #482). 12.11'de bulunan altı küme 14.11'de işlendi (1.13). **Kayıt dışı (depodaki kanıtla):** runbook §7'nin andığı `/etc/letsencrypt/` (sertifika ve **özel anahtar** asılları, önceki anahtarların arşivi) BK-12'de yok; BK-12 yalnızca `/opt/dsg-hrms/tls/` kopyasını sayıyor (A-05). | **L+** |
| **b)** Gösterimler tanımlanır | Gizlilik sınıfları ve şablonlar ✔; doldurulmuş Word formların depo kopyalarında üst veri temizliği ve SHA-256 özeti kural olarak işledi (BK-24, BK-33; PR #482). | **L+** |
| **c)** Elde etme … imha | UAT sır kopyası 13.11'de silindi; silmeden önce istenen değer karşılaştırması atlandı (sapma #386'da kayıtlı). BK-13 7 gün kuralı betikte (`KR-144`). Sahipsiz birim 0 (A8). Doldurulmuş formlar depoya alındıktan sonra Masaüstü klasörlerinin silinebilir olduğu defterde yazılı (BK-32, BK-33). | **L+** |
| **d)** Bilginin durumu | Başlık–geçmiş CI'da ✔; YAKLAŞIM §8 durumları biçim ve zamanlanmış taramayla denetleniyor (#408) ✔. BK-12'nin notu yalnızca 27.09 kopyasını anıyor; 03.11 kopyası ve 13.11 silinmesi yalnızca R-30'da (A-09). | **L+** |
| **e)** Paydaşlara erişilebilir | Kabul formu, prova listesi ve kabul raporu depoda ✔. İK setinin yeniden üretimi #399 yorumunda tarihli ✔. Dağıtım kaydı tanımı hâlâ yok (YAKLAŞIM §8 #5); durum raporu 3 Üst Yönetim'e ulaşmadı (O-3). | **L** |

**PA 1.1 = L+** (12.11: L). **İyileşme** (depodaki kanıta göre; B-bölümüne bağlı). "Oluştuğu anda deftere" ikinci modülde de işledi. F için kalan: runbook'ta anılan sunucu konumlarının defterle otomatik eşleşmesi ve kurulum dışında da çalışan imha denetimi.

### 5.2 PA 2.1 / PA 2.2

| Öznitelik | Derece | Gerekçe |
|---|---|---|
| PA 2.1 | **L** (12.11: L) | **(a)** Hedef yazılı ve uygulandı ✔. **(c)** BK-12 "kopya bırakılmaz" kuralının tespiti yalnızca kurulumda (betik); 18.11'den bu yana kurulum yok, aradaki 21 günde denetim yok. **(e)** Planlı yedek hâlâ yok (YAKLAŞIM §8 #6). |
| PA 2.2 | **L** (12.11: L) | Defter ve YAKLAŞIM ✔; saklama süreleri onaylı ✔; başlık–geçmiş ve §8 CI'da ✔. BK-12 notu eksik (A-09). |

### 5.3 12.11 bulgularının durumu

| 12.11 bulgusu | Durum |
|---|---|
| A-01 UAT sır kopyası | ✅ Silindi (13.11) ve betik denetimi (#391); ⚠️ karşılaştırma atlandı |
| A-10 defter eksikleri (§5.3 2–7) | ✅ Defter 1.13 (14.11, #392): BK-30, BK-31, BK-21, BK-28, BK-29 |
| A-05 (MAN.6 payı) sentetik birim | ✅ Silindi; geçici yığınlar `down -v` |
| A-13 (MAN.6 payı) YAKLAŞIM §8 #2, #7 | ✅ #392; durum biçimi #408 |
| `/root/.bash_history` gözden geçirmesi (12.11 gözlemi) | Bu ekte sunucuya bağlanılmadı; depoda kayıt bulunamadı → Konfigürasyon denetimi 2026-12-09 B-bölümü |

---

## 6. Derecelendirme özeti

| Süreç | PA 1.1 | PA 2.1 | PA 2.2 | Seviye | 12.11 (PA 1.1/2.1/2.2 → Sv) | Eğilim |
|---|---|---|---|---|---|---|
| MAN.1 Proje planlama | L | L | L | 1 | L / L / L → 1 | = |
| MAN.2 Değerlendirme ve kontrol | L+ | L | L+ | 1 | L / L / L → 1 | ↑ (1.1, 2.2) |
| MAN.4 Risk yönetimi | L | L | L | 1 | L / L / L → 1 | = |
| MAN.5 Konfigürasyon yönetimi | L+ | L+ | L | 1 | L / L / L− → 1 | ↑ |
| MAN.6 Bilgi yönetimi | L+ | L | L | 1 | L / L / L → 1 | ↑ (1.1; B-bölümüne bağlı) |

> **Okuma notu:**
> - **Seviye 2'ye neden ulaşılmadı:** Hiçbir süreçte PA 1.1 = F değil. Engeller: MAN.1 kaynak ve öncelik kararları RACI'deki A rolüne gitmedi; MAN.2 Üst Yönetim'e raporlama işlemedi; MAN.4 olaylardan risk belirleme seçici; MAN.5 sunucudaki elle işlemler kontrol dışı; MAN.6 runbook'taki sunucu konumları defterle eşleşmiyor.
> - **İyileşmenin kaynağı:** 12.11'de denetime kadar bekleyen plan, öğe listesi ve defter güncellemeleri bu dönem iş olurken yapıldı (O-2); kurulum betiği A6'yı kendisi yapıyor (#391).
> - **Gerilemeyen ama yerinde sayan:** MAN.1 ve MAN.4. 12.11'in "bayat çıktı" engeli kalktı; yerine yetki ve arayüz engeli çıktı (A-01). Bu engel otomatik denetimle değil, Üst Yönetim kararıyla kalkar.

## 7. #386–#395'in etkinliği (bu ekin süreçleri)

| İş | Etkinlik | Kanıt |
|---|---|---|
| #386 UAT: sır kopyası, yeniden başlatma, TLS | ⚠️ **Kısmen.** Üç madde de yapıldı ve TLS bitişten 15 gün önce yenilendi ✔. Ama iki adım yazıldığı gibi gerçekleşmedi: kopya karşılaştırılmadan silindi; yenilemede runbook adım 5 gerçekleşmedi ve sunulan sertifika eskisi kaldı, kanca elle çalıştırıldı. İK duyurusu yapılmadı. Kök neden (sunucuda elle işlemin doğrulanmaması, O-4) 07.12'de #477 olarak yeniden çıktı. Sapmalar şeffaf kayıtlı ve her birine kalıcı önlem eklendi (betik denetimi, `certbot` CI kuralı) | #386 yorumları 13.11, 01.12; #477 |
| #388 T1 kabulünün planlanması | ✅ **Etkili.** Plan 0.3.2, sıradaki modül, kabul işleri (#397, #398, #399) açıldı ve kapandı; kabul koşulsuz geçti; SYG-PERS-065 kabulde 5/5. Kalan: takvim kayması izlemesi (A-02) ve kararların yetkisi (A-01) bu işin kapsamında değildi | Plan 0.3.2; `KR-139`, `KR-153` |
| #391 dağıtım betiği ve ortam dosyaları | ✅ **Etkili.** Beş kurulumda A6 betikle kayda geçti; sır dizini, `main` atası, CI sonucu (`KR-150`) denetleniyor; örnek dosyalar CI'da; sahipsiz birim 0. **Sınır:** denetim yalnızca kurulumda çalışıyor (A-04) | Dağıtım kaydı A6 sütunu; A8 D-07, D-09, D-15, D-18 |
| #392 belge içerik tutarlılığı | ⚠️ **Kısmen.** Öğe listesi ve defter bu dönem iş olurken güncellendi (10 ve 5 sürüm); YAKLAŞIM §8 durumları CI'da (#408). Ama düzeltme sırasında yeni içerik hataları girdi (MAN.4 §2.1 sayımı, MAN.1 §7 #1 atfı) ve runbook ↔ defter/öğe listesi eşleşmesi kapsam dışında kaldı (A-05, A-06) | `git log`; YAKLAŞIM'lar `a6ae09b` |
| #394 geri dönüş yordamı (MAN.5 payı) | ✅ **Etkili.** Canlı geri dönüş provası adayla aynı pencerede yapıldı (A6.1, 4 dk 15 sn); betik hatası (#444) provada bulundu. Ayrıntısı Ek C | `2026-11-18-uat-geri-donus-sinamasi.md` |

#387, #389, #390, #393, #395 bu ekin süreçlerinde yalnızca risk defterine önlem olarak yansıdı (R-04 önlem 4, R-23 önlem 5); etkinlikleri Ek B ve Ek C'de.

---

## 8. Bulgular ve düzeltici eylemler

"İş" sütunu: **Bu iş** = #485 PR'ında belge düzeltmesi olarak giderilebilir. **Ayrı iş** = karar, betik veya CI değişikliği gerektirir; issue açılmalı.

| # | Önem | Bulgu → eylem | Süreç | İş |
|---|---|---|---|---|
| A-01 | **Yüksek** | **Üst Yönetim arayüzü işlemiyor; kaynak, öncelik ve risk kabulü kararları RACI'deki A rolüne gitmedi.** Durum raporu 2 ve 3 Üst Yönetim'e iletilmedi; rapor 3'ün Üst Yönetim'den istediği dört kararı `KR-139` Bilgi İşlem olarak verdi: üretim altyapısı tarihi ve bütçe (A = Üst Yönetim), R-09'un 6'dan 3'e düşürülüp kabulü (puan ≥ 6 için A = Üst Yönetim), sıradaki modül T2 (A = İK). MAN.1 YAKLAŞIM §7 #1 bunu "Üst Yönetim kararı" diye yazıyor. → Durum raporu 4, rapor 3 ile birlikte iletilir; `KR-139` (1), (2), (4) için Üst Yönetim'in, (7) için İK'nın **teyidi** tarihli kaydedilir. **Kalıcı önlem:** (i) karar defterine "RACI A" denetimi: karar türü RACI §3.2'deki bir satıra eşlenir; karar veren o satırın A'sı değilse durum "Teyit bekliyor" olur ve CI bunu açık nokta sayar; (ii) durum raporu N birleştirilirken N−1'in iletim tarihi boşsa CI düşer; (iii) YAKLAŞIM §2.4'e "puanı 6'nın altına indiren yeniden puanlama ile kabul aynı kişide birleşiyorsa Üst Yönetim teyidi gerekir" | MAN.1 / MAN.2 / MAN.4 | Bu iş (rapor 4, iletim talebi); ayrı iş (CI kuralları, teyit) |
| A-02 | Orta | **Takvim kayması geç fark ediliyor, analiz edilmiyor.** 23–27.11 haftası geçtikten sonra plan 10 gün geçmiş haftayı gösterdi; iki ertelemenin nedeni tek cümle; PV1 ("İK UAT için zaman ayırabilecek") yanlış çıktı, R-15 güncellenmedi; T1 çevrimi 50 gün (T3: 20). → R-15 ve PV1 yeniden değerlendirilir, kabul beklemesi için risk açılır ya da R-15'e işlenir. **Kalıcı önlem:** zamanlanmış tarama (`main-health-sweep` veya `open-points-check --sweep` benzeri) plan §5.2'deki hedef tarihi veya haftası geçmiş ve durumu değişmemiş satır için issue açar | MAN.2 / MAN.1 / MAN.4 | Bu iş (R-15, PV1); ayrı iş (tarama) |
| A-03 | Orta | **Olay tetikleyicisi seçici işliyor.** #450 (disk, A8'de Yüksek), #423 ve #477 (izin listesi ayrışması, iki kez), `KR-151`/`KR-152` (kabul ertelemesi), #478–#484 (`main` doğrulanmadı; R-28 tespit önleminin çalıştığına kanıt) deftere girmedi. → Bu dönem olayları deftere işlenir. **Kalıcı önlem:** `[HATA]` ve `[DÜZELTİCİ]` formlarına "Risk: R-NN / yeni / risk değil (gerekçe)" alanı; issue etiket denetimi alanın boş olmadığını denetler (PR şablonundaki risk satırının issue karşılığı) | MAN.4 | Bu iş (defter); ayrı iş (form, CI) |
| A-04 | Orta | **Sunucuda kurulum dışı elle işlemler doğrulanmıyor.** 13.11 (karşılaştırmasız silme), 01.12 (runbook adım 5; eski sertifika sunuldu), 07.12 (`docker restart`; #423'ün tekrarı) — her biri ayrı bir kuralla kapandı; A6 yalnızca `deploy-uat.sh` içinde. → A6, kurulumdan bağımsız çalıştırılabilen bir doğrulama komutuna ayrılır (`deploy-uat.sh` içinden de çağrılır); runbook'taki her elle işlemin son adımı olur ve sonucu dağıtım kaydına "(doğrulama)" satırı yazar; ortam dosyası özeti ile çalışan kapsayıcının özeti bu denetime girer (#477'nin önleyici faaliyetiyle birleştirilebilir). Sağlık taraması A6'nın salt okunur kısmını dönemsel çalıştırabilir | MAN.5 / MAN.6 | Ayrı iş (#477 kapsamı genişletilebilir) |
| A-05 | Orta | **TLS yenilemesinin sunucu konumları defterde ve öğe listesinde yok.** Runbook §7'deki `/etc/letsencrypt/` (özel anahtar asılları, önceki anahtarların arşivi, `renewal/*.conf`) BK-12'de ve KÖ-31'de; `/usr/local/sbin/dsg-renew-tls.sh` KÖ-13'te yok. 01.12 sapmasının kaynağı listede olmayan bu yapılandırmaydı. → BK-12, KÖ-13, KÖ-31'e eklenir. **Kalıcı önlem:** belge tutarlılığı kural 8'in genişletilmesi: runbook "Yer" tablolarındaki her mutlak sunucu yolu öğe listesinde veya bilgi defterinde geçer, geçmiyorsa CI düşer. Fiili durum: Konfigürasyon denetimi 2026-12-09 B-bölümü | MAN.6 / MAN.5 | Bu iş (defter, liste); ayrı iş (CI) |
| A-06 | Düşük | **YAKLAŞIM içerik hataları.** MAN.4 §2.1 "32 kayıt (R-01…R-30): … 3 kabul" — 14.11'de de R-32'ye kadar ve 4 kabuldü; MAN.1 §7 #1 "Üst Yönetim kararıyla" — `KR-139` Bilgi İşlem'in. → Düzeltilir. **Kalıcı önlem:** YAKLAŞIM'larda defter sayımı tekrarlanmaz, yalnızca deftere atıf yapılır (tekrarlanan sayım her olayda bayatlar) | MAN.4 / MAN.1 | Bu iş |
| A-07 | Düşük | Plan başlığı "Sürüm 0.3 — onaylandı", geçmiş 0.3.5'te (T3'te #127'deki bulgunun benzeri). → Başlık "0.3.5 (onaylı temel 0.3, 09.10.2026)". Belge tutarlılığı kural 1 sürüm alanını da denetleyebilir | MAN.1 | Bu iş; CI isteğe bağlı |
| A-08 | Düşük | R-03 (PİN-01 5/5, `KR-153`), R-25 (izin listesi 37 alıcı, #477), R-28 (#478–#484), R-09 (Üst Yönetim bilgilendirmesi) güncellenmedi | MAN.4 | Bu iş (risk gözden geçirmesi) |
| A-09 | Düşük | BK-12 notu 03.11 kopyasını ve 13.11 karşılaştırmasız silinmesini anmıyor (yalnızca R-30'da) | MAN.6 | Bu iş |
| A-10 | Düşük | Sürüm kontrol listesi A11 "aynı commit'ten" diyor; uygulamada yerel ortam `main`'den derleniyor (#399: `db46eaf`). Aday, `main`'in düzeltilmiş kurulum betiğiyle kuruldu (kayıtlı). → A11 metni uygulamaya göre karara bağlanır; kurulum betiğinin etiketten farklı sürümü kullanıldığında dağıtım kaydına yazılması kural olur | MAN.5 | Bu iş (metin); karar Doğuş Uçanok |
| A-11 | Gözlem | 13.11 yeniden başlatması İK'ya duyurulmadı (#386 adımı); mesai dışı, yaklaşık 1 dakika. Sapma issue'da kayıtlı | MAN.2 / MAN.5 | — |
| A-12 | Gözlem | RACI yetkinlik tablosu (§4.1) 06.10'dan beri aynı; T1'in getirdiği alanlar yok. Modül kapanışında güncellenmesi kural (§4.2); bu PR'da bekleniyor | MAN.1 | Bu iş |
| A-13 | Gözlem | Kural denetim envanteri (#466) yalnızca CONTRIBUTING'i kapsıyor; `KR-101`, RACI §3.2, plan §8 gibi yönetim kuralları için otomatik denetim yok. A-01 ve A-02'nin kalıcı önlemleri envantere bağlanmalı | MAN.1 / MAN.2 | Ayrı iş (A-01, A-02 ile) |

**Sıra önerisi:** A-01 durum raporu 4 ile (sınır 12.12.2026) ve T2 gereksinim toplantısından önce (T2 önceliğinin İK teyidi). A-04 bir sonraki UAT ortam dosyası değişikliğinden önce. A-05 bir sonraki TLS yenilemesinden önce (pencere 30.01.2027). A-02, A-03 bu PR'ın risk gözden geçirmesinde; CI ve tarama kısımları ayrı iş. Kalanlar bu PR'da.

## 9. Ana raporun doğrulaması için kritik iddialar

| İddia | Doğrulama |
|---|---|
| 48 commit, 48 PR (#396–#482) | `git log --oneline 388da21..a6ae09b \| wc -l`; `gh pr list --state merged --search "merged:>=2026-11-12" --json number,mergeCommit` |
| 48/48 PR onayı birleştirmeden önce | `gh pr view <n> --json mergedAt,comments` ("onaylıyorum" içeren yorumun en erken zamanı < `mergedAt`) |
| Plan 4, risk 9, öğe listesi 10, bilgi defteri 5 sürüm; 15 karar | `git log 388da21..a6ae09b -- <dosya>`; geçmiş tabloları; `grep -c "^\| KR-" docs/karar-kayit-defteri.md` (138 → 153) |
| `KR-139` Üst Yönetim'e sunulan konuları Bilgi İşlem karara bağladı | `docs/karar-kayit-defteri.md` `KR-139` "Karar veren"; durum raporu 3 §6 ve "İletim kaydı"; RACI §3.2 |
| Kabul ertelemesi 10 gün geç kaydedildi | `KR-151` (20.11), `KR-152` (07.12); 23–30.11 ve 02–06.12 arasında commit yok; 23.11–07.12 arasındaki issue yorumları (yalnızca 01.12: #386, #472, #474) kabul takvimini anmıyor (`git log`, `gh api repos/{owner}/{repo}/issues/comments?since=2026-11-23T00:00:00Z`) |
| #386–#395 kapanma süresi medyan 1,70 gün, en uzun 19,01 | `gh issue view <n> --json createdAt,closedAt` |
| Olaylar deftere girmedi | `git show a6ae09b:docs/33061/MAN.4-risk-yonetimi/risk-kayit-defteri.md \| grep -i "disk\|#450\|#477\|#423\|#478"` (sonuç yok) |
| TLS konumları BK/KÖ'de yok | `grep -n letsencrypt` runbook ↔ `bilgi-kayit-defteri.md`, `konfigurasyon-ogeleri.md` (yalnızca runbook'ta) |
| Etiketler | `git tag -n2`; `git for-each-ref refs/tags/v0.3.0 refs/tags/v0.3.0-rc.1 --format='%(taggerdate:iso) %(*objectname:short)'` |
| Dal Koruma Denetimi 47/48 | `gh run list --workflow branch-protection-check.yml --branch main --json headSha,conclusion,createdAt` |

---

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-12-09 | 1.0 | İlk sürüm (#485) | Bilgi İşlem |
