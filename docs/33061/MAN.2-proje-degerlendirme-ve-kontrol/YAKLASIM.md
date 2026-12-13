# MAN.2 — Süreç Yaklaşımı

**Belge kimliği:** MAN.2-YAK
**Süreç:** MAN.2 — Proje Değerlendirme ve Kontrol
**Son güncelleme:** 2026-12-13
**Karşıladığı öznitelik maddeleri:** `PA 2.1`: hedefler, izleme sıklığı, sorumluluklar, kaynaklar ve arayüzler. `PA 2.2 (a)`: sürecin dokümante edilmiş bilgi gereksinimleri belirlenir. `PA 2.2 (b)`: bu bilginin kontrol gereksinimleri belirlenir.

> **Yaklaşım belgesi nedir?** Sürecin **nasıl işletildiğini** tanımlar: hangi bilgi
> üretilir, hangi biçimde, kim üretir, nasıl kontrol edilir. Bu belge bugünkü uygulamayı
> anlatır; henüz uygulanmayan adımları ayrıca işaretler (§8).

---

## 1. Sürecin amacı ve sınırı

Proje değerlendirme ve kontrol, projenin plana göre nerede olduğunu belirler, sapmaları
inceler, gerektiğinde düzeltici faaliyet veya yeniden planlama başlatır ve paydaşları
bilgilendirir (TS ISO/IEC TS 33061, MAN.2).

**Kapsamdadır:** ilerlemenin izlenmesi, ölçütler, kapı ve geçiş kararları, sapma ve
düzeltici faaliyet, durum raporu, kapanış gözden geçirmesi ve alınan dersler.

**Kapsamda değildir:** planın kendisi (MAN.1), risk kaydı (MAN.4), süreç uygunluk
denetimi (MAN.8). MAN.8 denetimleri bu sürece girdi verir.

---

## 2. Süreç bugün nasıl işletiliyor?

Bugün proje kontrolü dört araçla ve dönemsel durum raporuyla yapılıyor (§2.5).

### 2.1 Sürekli izleme: GitHub

- **Milestone'lar** aşama ilerlemesini ölçer (WBS §5). Örnek, 05.10.2026: `A2 — Temel Modüller` 86 kapalı / 9 açık.
- **Issue'lar** işi taşır. Her issue `tur:`, `surec:`, `oncelik:` etiketi ve milestone alır (CONTRIBUTING §5, §10).
- **Projects panosu** işin durumunu gösterir: `Backlog` → `In Progress` → `Review` → `Done`.
- **CI** her PR'da kalite kapılarını çalıştırır. `main` kırmızıya düşerse `[HATA]` issue'su kendiliğinden açılır (CONTRIBUTING §1.1, #129).

### 2.2 Kapılar ve geçiş yetkisi

Bir sonraki adıma geçiş, `proje-plani.md` §3.1'deki kapılarla yetkilendirilir:

| Kapı | Karar veren | Kayıt | Örnek |
|---|---|---|---|
| G1 — Gereksinim kilidi | İK | Onaylı `PG-<MODÜL>.md` (`KR-068`) | T3: İK toplantısı 23.09.2026, `PG-KMLK.md`. T1: 19.10.2026, `PG-PERS.md` |
| G2 — Geliştirme tamam | Bilgi İşlem | Doğrulama raporu (TEC.9) | T3: GEÇTİ, 04.10.2026 (`TEC.9-dogrulama/raporlar/2026-10-04-t3-dogrulama-raporu.md` §5.1); kabul edilen `v0.2.0` için yeniden kayıt 14.10.2026 (aynı rapor 2.0, §5.2, #209). T1: 15.11.2026, kabul adayına göre yeniden kayıt (`2026-11-15-t1-dogrulama-raporu.md` 2.0–2.2, #399) |
| G3 — Kabul | İK | İmzalı kabul formu (TEC.11) | T3: **Kabul**, 13.10.2026, `v0.2.0-rc.5` = `v0.2.0` (`KR-105`; `TEC.11-gecerleme/kayitlar/2026-10-13-t3-kabul-formu.md`). Islak imzalar kalite belgeleriyle proje sonunda toplanır (`KR-107`). T1: **Kabul**, 08.12.2026, `v0.3.0-rc.1` = `v0.3.0` (`KR-153`) |
| G4 — Kapanış | Bilgi İşlem | Kapanış gözden geçirmesi (§2.4) | T3: 13.10.2026 (`kayitlar/2026-10-13-t3-kapanis-gozden-gecirmesi.md`). T1: 09.12.2026 (`kayitlar/2026-12-09-t1-kapanis-gozden-gecirmesi.md`) |

### 2.3 Aşama kapanışı ve modül sonu denetimi

- **Aşama kapanışı:** Her aşama bir kapanış değerlendirmesiyle biter. Ne üretildiği, neyin
  kanıtlandığı ve neyin devredildiği yazılır. Örnek: `MAN.1-proje-planlama/A1-asama-kapanis-degerlendirmesi.md` (MAN-004, 12.09.2026).
- **Modül sonu süreç denetimi (MAN.8):** Bugün projenin en güçlü kontrol aracıdır. T3 sonu
  denetimi (`MAN.8-kalite-guvence/raporlar/2026-10-02-t3-surec-denetimi.md`) bulgularını
  düzeltici iş planına çevirdi; plan maddeleri issue olarak açıldı (#125–#136).

### 2.4 Sapma, düzeltici faaliyet ve yeniden planlama

| Durum | Ne yapılır | Kayıt |
|---|---|---|
| Ürün hatası | Kök nedeniyle issue; regresyon testiyle kapanır | `tur:hata` (TEC.13) |
| Süreç sapması | Düzeltici faaliyet; neden, önlem, doğrulama | `tur:duzeltici-faaliyet` (örn. #128, #129) |
| Kapsam değişikliği | Değişiklik talebi; İK kabul eder (RACI §3.2) | `tur:degisiklik-talebi` (örn. #77) |
| Sıra veya kapsam sapması | Karar yazılır, plana yansıtılır (MAN.1 §2.6) | `KR-NNN` + plan revizyonu |
| Hedef tarihi geçti | Sapma analizi: neden, etki, risk, yeni hedefin kararı; plan §5.2 güncellenir (aşağıda) | B8 taramasının `[GÖREV]` issue'su, `KR-NNN`, `R-15` |
| Risk niteliğinde olay | Olay kaydı ve risk defteri (MAN.4) | `TEC.13-bakim/kayitlar/`, `R-NN` |

**Hedef tarihi ve takvim sapması (#489).** Plan §5 tarihle değil sırayla kuruludur; bir
satıra hedef tarih ancak kesinleşince yazılır (örn. modülün kabul haftası). Hedef plan §5.2'de
kalın yazılır ve tarih taşır: `**Kabul hedefi: 23–27.11.2026 haftası**` ya da
`**Kabul oturumu: 08.12.2026 15:00**` (aralıkta bitiş günü sayılır). Hedef değişince eskisi düz
metne iner; yalnızca kalın olan günceldir.

- **Kabul oturumu tarihi aday etiketlenmeden önce** İK ile kesinleşir, karar defterine ve plana
  yazılır. Kabulü bekleyen aday etiketi varken o sürümün satırında `**Kabul oturumu: <tarih>**`
  yoksa PR denetimi düşer (ADR-0011 §6 A40; T1 dersi D-09).
- **Tarih geçince** zamanlanmış tarama tek bir `[GÖREV]` issue'su açar (B8). Issue kapanmadan
  sapma analizi yazılır: neden (tek cümle yetmez), etki, risk (`R-15` ya da ilgili risk, issue
  kayda işlenir) ve yeni hedefin kararı (`KR-NNN`). Kabul haftası ve tarihi takvim revizyonu
  sayılmaz (plan 0.3.2); aşama sırası veya kapsam değişirse plan revizyonu ve onayı gerekir.

Neden: T1'de kabul hedefi (23–27.11.2026) geçtikten 10 gün sonra plana işlendi, iki ertelemenin
nedeni tek cümleydi ve aday oturum tarihi kesinleşmeden etiketlendi (T1 modül sonu denetimi
A-02). Kural T1 geçmişinde sınandı: tarama ilk hedefi 21.11'de, ikincisini 28.11'de bulurdu;
denetim 0.3.3'teki satırı oturum tarihi olmadığı için düşürürdü.

Modül kapanışında (G4) **kapanış gözden geçirmesi** yapılır: planla gerçekleşenin
karşılaştırması, sapmalar, ölçütler ve alınan dersler. Kayıt `kayitlar/` altına yazılır.

### 2.5 Durum raporu

`proje-plani.md` §8 ve §9, Üst Yönetime **dönemsel** yazılı durum raporu öngörür ama
dönemi tanımlamaz. Bu belge dönemi şöyle tanımlar:

- **Her modül kapanışında** ve **en geç ayda bir** (onay: Doğuş Uçanok, 05.10.2026; `KR-101`). Bu, risk gözden geçirmesinin sıklığıyla aynıdır (`risk-kayit-defteri.md`); iki iş birlikte yapılır.

Raporun içeriği:

1. Aşama ve modül ilerlemesi (milestone sayıları, geçilen kapılar).
2. §3'teki ölçütlerin gerçek değerleri; kalite güvence ölçütleri K1–K6 dâhil.
3. Puanı 6 ve üzeri riskler; kabul bekleyen riskler (risk defteri §1, MAN.4).
4. Plandan sapmalar, alınan kararlar, yeniden planlama ihtiyacı.
5. Rol ve kaynak yeterliliği (tek geliştirme kanalı, `R-05`; bekleyen altyapı B2, B4, B5, B9).
6. Üst Yönetimden beklenen onaylar.

Rapor Üst Yönetime iletilir; iletim tarihi ve alıcı rapora yazılır. Raporlar `raporlar/` altındadır: 1 (06.10.2026, #127), 2 (13.10.2026, #206), 3 (12.11.2026, #385), 4 (09.12.2026, #485). Rapor 2, 3 ve 4 Üst Yönetim'e 09.12.2026'da birlikte iletildi (#487).

İletim, raporun sonundaki `**İletim kaydı:**` satırına tarihle başlayarak yazılır (`GG.AA.YYYY — kim, kime`). Yeni bir rapor birleştirilirken önceki raporların hepsinde iletim tarihi bulunmalıdır; belge tutarlılık denetimi bunu sınar (ADR-0011 A21 (14)) (#487). Rapor 1, onay setiyle iletildi; Üst Yönetim 09.10.2026'da imzaladı (`KR-103`).

---

## 3. İzlenen ölçütler

Ölçütler `proje-plani.md` §8.1'den gelir. Hedef değerleri henüz tanımlı değildir.

| Ölçüt | Veri kaynağı |
|---|---|
| Modül çevrim süresi (gereksinim toplantısı → kabul) | Toplantı kaydı tarihi, kabul formu tarihi |
| Açık / kapanan risk sayısı | `risk-kayit-defteri.md` §3 |
| Test kapsamı yüzdesi | CI kanıt özeti (`TEC.9-dogrulama/kayitlar/`) |
| Kabul testinde çıkan bulgu sayısı | Kabul formu, TEC.11 kayıtları |
| Değişiklik talebi sayısı | `tur:degisiklik-talebi` etiketli issue'lar |

**Kalite güvence ölçütleri (K1–K6):** Durum raporunun §3'ü yukarıdaki proje ölçütlerinin
yanında MAN.8'in kalite güvence ölçütlerini de verir: denetim bulgusu takip oranı, denetim
issue'su kapanma süresi, `main` CI başarı oranı ve kırmızı olaylar, PR'da ilk çalıştırmada
geçme oranı, birleştirme disiplini ve kaçan hata. Tanımlar, veri kaynakları ve hedefler
MAN.8 YAKLAŞIM §2.5'tedir; T3 başlangıç değerleri
`MAN.8-kalite-guvence/kayitlar/2026-10-15-kg-olcutleri-t3-baslangic.md`'dedir. Ayrı bir
aylık kalite raporu yazılmaz (`KR-111`, #217). Ölçüt tablosu
`node .github/scripts/qa-metrics.mjs --since <önceki rapor> --until <rapor tarihi>` çıktısından
alınır; çıktının "Yöntem" satırı rapora yazılır, CI 12.12.2026'dan sonraki raporlarda bu satırı
arar (#496). T1'de ölçütler dört hafta ölçülmemişti (T1 modül sonu denetimi B-03).

---

## 4. Roller

| Rol | Görev |
|---|---|
| Bilgi İşlem (Doğuş Uçanok) | İzler, raporu yazar, G2 ve G4 kararlarını verir (RACI: A/R). Değişiklikleri onaylar (`KR-096`) |
| Geliştirme yardımcısı (Claude) | Ölçütleri derler, taslak hazırlar. Onay vermez |
| İK Birimi | G1 ve G3 kararları; değişiklik talebinin kabulü. Danışılır (C) |
| Üst Yönetim | Durum raporunu alır (I); kapsam, kaynak ve risk kabulü kararları |

---

## 5. Üretilen bilgi ve biçimi (`PA 2.2 a`)

| Bilgi | Yer | Biçim | Kim |
|---|---|---|---|
| Durum raporu | `raporlar/YYYY-AA-durum-raporu.md` | §2.5'teki altı başlık; iletim kaydı | Bilgi İşlem |
| Modül kapanış gözden geçirmesi | `kayitlar/YYYY-AA-GG-<modül>-kapanis-gozden-gecirmesi.md` | Plan–gerçekleşen, sapmalar, ölçütler, G4 kararı | Bilgi İşlem |
| Alınan dersler | `kayitlar/YYYY-AA-GG-<modül>-alinan-dersler.md` | Ne oldu, neden, ne değişecek | Bilgi İşlem |
| Aşama kapanış değerlendirmesi | `MAN.1-proje-planlama/A<n>-asama-kapanis-degerlendirmesi.md` | Üretilen, kanıtlanan, devredilen | Bilgi İşlem |
| İlerleme | GitHub milestone, issue, Projects panosu | Etiket ve milestone zorunlu | PR/issue sahibi |
| Sapma ve düzeltici faaliyet | GitHub issue (`tur:hata`, `tur:duzeltici-faaliyet`, `tur:degisiklik-talebi`) | Şablonlu issue | Bulan |

---

## 6. Bilginin kontrolü (`PA 2.2 b`)

- **Değişiklik yolu:** Raporlar ve kayıtlar PR ile depoya girer; inceleme onayı birleştirmeden önce yazılır (`KR-096`).
- **Değişmezlik:** Gönderilmiş bir durum raporu sonradan değiştirilmez. Düzeltme gerekirse bir sonraki raporda belirtilir.
- **Tarih ve sahip:** Her rapor ve kayıtta tarih, hazırlayan ve değişiklik geçmişi bulunur.
- **Kişisel veri:** Raporlar sayı ve karar taşır; kişi adı veya kişisel veri içermez.
- **GitHub verisinin kalıcılığı:** Milestone sayıları ve ölçüt değerleri rapora yazılarak dondurulur; panonun anlık görüntüsüne güvenilmez.

---

## 7. Sürecin çıktıları ile bu belgenin eşlemesi

| 33061 çıktısı (MAN.2) | Karşılığı |
|---|---|
| a) Performans ölçütleri veya değerlendirme sonuçları mevcut | §3, durum raporu |
| b) Rol ve sorumlulukların yeterliliği değerlendirilir | Durum raporu başlık 5 |
| c) Kaynakların yeterliliği değerlendirilir | Durum raporu başlık 5 |
| d) Teknik ilerleme gözden geçirilir | §2.3, kapanış gözden geçirmesi |
| e) Sapmalar incelenir ve analiz edilir | §2.4 |
| f) Paydaşlar bilgilendirilir | §2.5 durum raporu |
| g) Düzeltici faaliyet tanımlanır ve yönlendirilir | §2.4, `tur:duzeltici-faaliyet` |
| h) Gerektiğinde yeniden planlama başlatılır | §2.4, MAN.1 §2.6 |
| i) Bir sonraki kilometre taşına geçiş yetkilendirilir | §2.2, G1–G4 |
| j) Proje hedeflerine ulaşılır | Kabul formları, durum raporu |

---

## 8. Açık noktalar

Durumlar 14.10.2026'da T3 modül sonu denetimine (MAN.8 Ek A §2) göre güncellendi (#214).

| # | Açık nokta | İzlendiği yer | Durum |
|---|---|---|---|
| 1 | ~~Hiç durum raporu yazılmadı. 18.09.2026'da "A2 başlarken" diye söz verilmişti; A2 24.09'da başladı~~ | #127, #206 | ✅ Kapandı: durum raporu 1 (06.10.2026) ve 2 (13.10.2026) `raporlar/` altında |
| 2 | §3'teki beş ölçütün hiçbiri henüz ölçülmedi; hedef değerleri yok | #127 | ⚠️ Kısmen: ölçütler durum raporu 1 ve 2'de gerçek değerle verildi (14.10.2026); hedef değerleri hâlâ yok |
| 3 | ~~Kapanmış modül olmadığı için kapanış gözden geçirmesi ve alınan dersler kaydı yok~~ | #206 | ✅ Kapandı (13.10.2026): T3 kapanış gözden geçirmesi ve alınan dersler `kayitlar/` altında; durum raporu 2 `raporlar/` altında |
| 4 | ~~A1 kapanış değerlendirmesi "üst yönetim bilgisine sunulacak" durumunda kaldı; iletim kaydı yok~~ | #127 | ✅ Kapandı (06.10.2026): A1 durumu durum raporu 1 §2 ile Üst Yönetime sunuldu |
| 5 | ~~`KR-077` fiilî bir yeniden planlamadır; plana etkisi analiz edilmedi~~ | #127 (MAN.1) | ✅ Kapandı (06.10.2026): plan 0.3 §5.2 T3'ün öne alınmasını yansıtıyor; Üst Yönetim onayladı (`KR-103`) |
| 6 | Ölçütleri GitHub'dan otomatik derleyen bir araç yok; değerler elle toplanacak | — | Açık |
| 7 | Eskalasyon eşiği tanımlı değil. Bugünkü tek yazılı kural: puanı 6 ve üzeri risk Üst Yönetime gider (MAN.4) | — | Açık |
| 8 | ~~Durum raporu 2 ve 3 Üst Yönetim'e iletilmedi; karar konuları Bilgi İşlem'ce karara bağlandı (`KR-139`). İletimi ve kararın RACI'deki A rolüne gitmesini zorlayan bir adım yok (T1 modül sonu denetimi A-01)~~ | #487 | ✅ Kapandı (12.12.2026, #487): rapor 2, 3 ve 4 09.12.2026'da iletildi, Üst Yönetim 10.12.2026'da `KR-139` (1)–(4)'ü teyit etti (`KR-156`); önceki raporun iletim tarihi CI'da (A21 (14)). Kararın RACI'deki A rolüne gitmesi de CI'da: `KR-161`'den itibaren kaynakta RACI §3.2 satırı ve karar veren rol, A değilse "Teyit bekliyor" (A21 (20); kural envanteri Y-02, Y-03; #518) |

---

## 9. Gözden geçirme

Bu belge her modül sonu süreç denetiminde (MAN.8) ve ilk durum raporundan (#127) sonra
gözden geçirilir. Rapor dönemi pratikte işlemiyorsa burada değiştirilir.

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-10-05 | 1.0 | İlk oluşturma (#130) | Bilgi İşlem |
| 2026-10-06 | 1.1 | §2.5 durum raporu sıklığı onaylandı (`KR-101`, #177) | Bilgi İşlem |
| 2026-10-13 | 1.2 | §2.2 G4 durumu ve §8 açık nokta 3: T3 kapanışı (#206) | Bilgi İşlem |
| 2026-10-14 | 1.3 | T3 modül sonu gözden geçirmesi: §2.2 G2 yeniden kaydı ve G3 kabulü; §8 açık nokta 1, 4, 5 kapandı, 2 kısmen (#214) | Bilgi İşlem |
| 2026-10-15 | 1.4 | §2.5 ve §3: durum raporunun §3'ü kalite güvence ölçütlerini (K1–K6, MAN.8 YAKLAŞIM §2.5) de içerir; ayrı kalite raporu yazılmaz (`KR-111`, #217) | Bilgi İşlem |
| 2026-11-14 | 1.5 | §2, §2.5: durum raporları 1–3 var; "henüz yok" ve "ilk rapor" ifadeleri bayattı (T1 geliştirme sonu denetimi A-13; #392) | Bilgi İşlem |
| 2026-11-20 | 1.6 | §8: Durum sütunu eklendi; durum hücreleri MAN.6 YAKLAŞIM §2.4 biçimine getirildi (#408) | Bilgi İşlem |
| 2026-12-09 | 1.7 | §2.2 T1 kapıları (G1–G4); §8 açık nokta 8: durum raporu iletimi (T1 modül sonu denetimi A-01, #485) | Bilgi İşlem |
| 2026-12-11 | 1.8 | §2.5: rapor 4 ve 09.12.2026 iletimi; `İletim kaydı` satırı ve CI denetimi (A21 (14)); §8 açık nokta 8 kısmen, Üst Yönetim teyidi (`KR-156`, #487) | Bilgi İşlem |
| 2026-12-11 | 1.9 | §2.4: hedef tarihi biçimi, kabul oturumu tarihi adaydan önce (A40), tarih geçince tarama ve sapma analizi (B8) (T1 modül sonu denetimi A-02, #489) | Bilgi İşlem |
| 2026-12-12 | 1.10 | §2.5: K1–K6 tablosu `qa-metrics.mjs` çıktısından; yöntem satırı CI'da (T1 modül sonu denetimi B-03, #496) | Bilgi İşlem |
| 2026-12-13 | 1.11 | §8 açık nokta 8 kapandı: karar onaylayanı CI'da (A21 (20), #487); zamanlanmış tarama (#522) | Bilgi İşlem |
