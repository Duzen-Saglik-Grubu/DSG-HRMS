# T1 Personel Yönetimi — Doğrulama Raporu

**Belge kimliği:** TEC.9-RPR-2026-11-15-T1
**Süreç:** TEC.9 — Doğrulama (`TEC.9.BP3`, `TEC.9.BP4`)
**Doğrulanan:** T1 Personel Yönetimi, `main` @ `104948f` (`v0.2.0-114-g104948f`); kabul adayı `v0.3.0-rc.1` bu commit'in üstüne yalnızca sürüm hazırlık belgelerini ekler (§1.2). UAT'de çalışan `v0.2.0-113-g1eaee8f` ile **üretim kodu aynıdır**. Sürüm 1.x `main` @ `18b7611`'i kapsıyordu (§5.1)
**Ölçüt:** `SYG-PERS` 0.35, 80 sistem gereksinimi (`TEC.3`). Sürüm 1.x: `SYG-PERS` 0.29, 79 madde
**CI çalışması:** [44259012627](https://github.com/Duzen-Saglik-Grubu/DSG-HRMS/actions/runs/44259012627) — başarılı (18.11.2026); kalıcı özet: [`2026-11-18-v0.2.0-114-g104948f-ci-kanit-ozeti.md`](../kayitlar/2026-11-18-v0.2.0-114-g104948f-ci-kanit-ozeti.md). API sözleşme denetimi aynı commit'te başarılı (44259012604). Kabul adayı `42d62bf`: [44327567402](https://github.com/Duzen-Saglik-Grubu/DSG-HRMS/actions/runs/44327567402) — başarılı; özet: [`2026-11-18-v0.3.0-rc.1-ci-kanit-ozeti.md`](../kayitlar/2026-11-18-v0.3.0-rc.1-ci-kanit-ozeti.md). Sürüm 1.x: [43700811853](https://github.com/Duzen-Saglik-Grubu/DSG-HRMS/actions/runs/43700811853) (15.11.2026)
**Tarih:** 2026-11-15
**Son güncelleme:** 2026-12-08 (2.2)
**Hazırlayan:** Bilgi İşlem

> Doğrulama, ürünün **doğru yapılıp yapılmadığını** gösterir (ADR-0011 §8). Doğru ürünün
> yapılıp yapılmadığını, yani İK kabulünü, TEC.11 geçerlemesi gösterir; bu rapor onun
> yerine geçmez.
>
> **Kabul adayı (2.0):** Rapor, `v0.3.0-rc.1` etiketlenmeden önce kabule sunulacak kod için
> güncellendi ve G2 yeniden kaydedildi (TEC.9 YAKLAŞIM §2.2 madde 4; #399). Başlık, gereksinim
> tablosu ve CI kanıt özeti `104948f`'i gösterir. Etiketin commit'i bundan yalnızca belge
> farkıyla ayrılır; etiketin CI kanıt özeti sürüm kontrol listesi A7'de üretilir ve bu
> rapora A9 kayıt PR'ında bağlanır.

---

## 1. Özet

| Ölçü | Değer |
|---|---|
| Sistem gereksinimi | 80 (1.x: 79; SYG-PERS-080 #424 ile eklendi) |
| Kanıtı olan | **80** (CI'da her PR'da denetleniyor; 065'in kanıtı bu raporun inceleme satırıdır, §4.4) |
| Testle doğrulanan | 75 (yöntem: Test) |
| Ölçümle doğrulanan | 4 (yöntem: Analiz; SYG-076…079, [performans ölçüm raporu](2026-11-10-t1-performans-olcumu.md); 076, 077 ve 079 kabul adayında yeniden ölçüldü, §4.1) |
| İncelemeyle doğrulanan | 1 (SYG-065; kabul oturumunda 08.12.2026, uygun, §4.4) |
| Gösterim | Yok: SYG-PERS'te gösterim yöntemli gereksinim yok |
| Açık nokta | Doğrulamayı engelleyen yok; §6 |
| Backend testi | 1.331 geçti (Domain 241, Application 371, Infrastructure 108, Mimari 140, Entegrasyon 471); 1.x: 1.281 |
| Ön yüz testi | 386 geçti (1.x: 383) |
| Uçtan uca test | 22 senaryo geçti: 15 personel, 7 kimlik |
| Kod kapsamı | Backend genel **%91,2** (eşik %75), Domain **%98,2** (eşik %90), ön yüz satır **%84,2** (eşik %70) |

**Sonuç:** T1'in 80 sistem gereksiniminin **79'u** `104948f`'te doğrulandı: 75'i testle, 4'ü
ölçümle. SYG-PERS-065 sistem dışı bir kurum kontrolüdür (gizlilik taahhüdü). Gereksinimin
kendisi doğrulamayı **kabul oturumuna** bağlar; ön sayım yapıldı (§4.4). G2 kapısının
otomatik kapılarının tamamı geçti (§5.2). Ölçümle doğrulanan dört gereksinimden üçünün
(liste, kart, kan grubu süzgeci) ölçümü önceki üretim koduyla yapıldı; kabul adayında
yinelenir (§4.1).

**2.2 (08.12.2026):** SYG-PERS-065 kabul oturumunda incelemeyle doğrulandı (5 / 5, uygun;
§4.4). Böylece 80 sistem gereksiniminin **80'i** doğrulandı.

### 1.1 T1 sırasında değişiklik talebiyle değişen gereksinimler

SYG-PERS 22.10.2026'da yazıldıktan sonra on üç değişiklik talebi geldi. İlk dokuzunun
onaylayan rol kaydı:
`TEC.2-paydas-ihtiyac-ve-gereksinimleri/kayitlar/2026-11-14-t1-degisiklik-talebi-onay-kaydi.md`.
Son dördü G2'nin ilk kaydından (15.11.2026) sonra geldi; onayları talebin kendisinde yazılıdır
ve birleştirmede CI denetledi (ADR-0011 §6 A26). Gereksinim tablosu (§7) talebin **son**
metnini doğrular.

| Talep | PR | Etkilenen SYG | Doğrulama kanıtı (`104948f`) |
|---|---|---|---|
| #270 | #271 | — (SYG yazılmadan önce; PG-PERS-12 kapsamı) | SYG-PERS 22.10'da talebin metniyle yazıldı |
| #284 | #287 | 018 (firma tarih aralıklı) | `AssignmentTimelineTests`, `PersonnelSyncStoreTests` |
| #321 | #323 | 022 (esas sicil: en eski işe giriş) | `PersonListApiTests`, `PersonListFilterApiTests` |
| #333 | #334 | 046, 048 (bildirim Sistem Yöneticisine de) | `CorrectionsApiTests`, `NotificationBell.test.tsx` |
| #344 | #345 | 012 (uyarı e-postayla da) | `PersonnelSyncAlertsTests`, `NotificationBell.test.tsx` |
| #348 | #349 | 043, 072 (yakınlık referans veriden) | `ReferenceDefinitionsApiTests`, `EmergencyContactsApiTests`; uçtan uca senaryo 8 |
| #352 | #351 | 072 (pasif tanım yeniden aktif) | `ReferenceDefinitionsApiTests`, `ReferenceDataPage.test.tsx`; uçtan uca senaryo 8 |
| #355 | #356 | 042, 043, 052 (kendi görevini ve acil durum kişisini girebilir) | `EmploymentDutiesApiTests`, `EmergencyContactsApiTests`; uçtan uca senaryo 10 |
| #374 | #376 | 055, 062 (`system.encryption.update`) | `AccessControlApiTests`, `PersonalDataEncryptionApiTests` |
| #415 | #416 | 011 (şema denetimi her senkronizasyon çalışmasından önce; davranış değişmedi). Yalnızca SYG metni; rol onayı gerekmedi | `LogoFieldScopeTests`, `PersonnelSyncServiceTests` |
| #424 | #427 | 017, 022; **080 eklendi** (çok sicilli kişide elle sicil sırası, `KR-146`). İK onayı 16.11.2026 | `EmploymentOrderApiTests`, `EmploymentRankingTests`, `PersonCardPage.test.tsx` |
| #425 | #429 | 011 (altıncı tablo `LH_001_ASSIGN`), 018, 020 (tarihçe işe giriş tarihinden, `KR-147`). İK onayı 16.11.2026, kapsam değişikliği dâhil | `LogoFieldScopeTests`, `EmploymentHistoryApiTests`, `EmploymentHistoryDialog.test.tsx` |
| #432 | #433 | 018, 021 (dönemler LOGO görevlendirme geçmişinin yansıması; son dönem çıkışın ertesi günü, `KR-148`). İK onayı 17.11.2026 | `AssignmentMirrorTests`, `PersonnelSyncStoreTests` |

Dört talebin (#284, #321, #333, #355) İK onayı birleştirmeden sonra geriye dönük alındı
(#387). İlk dokuz talep kabul planına `T-xx` teyit maddesi olarak girer (#398); İK teyidi
geçerleme konusudur, bu raporun değil. #424, #425 ve #432 İK'nın 15.11.2026 provasından
sonra kendi isteğiyle geldi; davranışları 17.11.2026'da UAT'de yeniden denendi (kabul planı
§4, #435).

**G2'den sonra davranış değiştiren düzeltmeler** (TEC.9 YAKLAŞIM §2.2 madde 4):

| Hata | PR | Etkilenen SYG | Değişen davranış | Kanıt (`104948f`) |
|---|---|---|---|---|
| #419 | #421 | 072 | Referans veri değişince kişi kartı ve liste hemen yenilenir (önce bir dakikaya kadar eski kalıyordu) | `ReferenceDataPage.test.tsx`, `PersonListApiTests` |
| #420 | #421 | 028, 031 | Davranış değişmedi; iki gereksinimin testi kabul kriterine genişletildi (§6 madde 8) | `PersonListApiTests` |
| #422 | #426 | 012 | Senkronizasyon uyarısı e-postası kısa kesintide kaybolmaz; 1, 5 ve 15 dakika sonra yeniden denenir (ADR-0012 §5) | `NotificationDispatcherTests` |
| #423 | #426 | 047 | Parametredeki İK adresi izin listesi dışındaysa sağlık ucu bunu gösterir | `CorrectionNoticeRecipientHealthCheckTests` |

### 1.2 UAT'deki yapı, doğrulanan commit ve kabul adayı

| | UAT (`v0.2.0-113-g1eaee8f`, 17.11.2026) | Doğrulanan (`104948f`) | Kabul adayı `v0.3.0-rc.1` |
|---|---|---|---|
| Üretim kodu (`src`) | — | Aynı: `git diff 1eaee8f 104948f -- src docker/compose.yml` boş | Aynı: etiketlenen commit `42d62bf`; `git diff 104948f 42d62bf -- src docker .github` boş. Sürüm hazırlık PR'ı (A1) yalnızca CHANGELOG, README ve kabul planını değiştirdi. CI: [`2026-11-18-v0.3.0-rc.1-ci-kanit-ozeti.md`](../kayitlar/2026-11-18-v0.3.0-rc.1-ci-kanit-ozeti.md) |
| Migration | 38 | 38; son migration `20261117160540_T1AssignmentMirror`, UAT'deki geçmişle aynı (A6, 17.11.2026) | Aynı |
| Değişen başka öğeler | — | Ön yüz bağımlılık kapısı ve dağıtım betiğinin CI denetimi (#434), belgeler | Belgeler |

Sürüm 1.x'teki `18b7611`'e göre üretim kodu değişti: #419, #422, #423, #424, #425 ve #432
(47 dosya; üç migration: `T1EmploymentRank`, `T1AssignmentSource`, `T1AssignmentMirror`). Bu
yüzden 10.11.2026 ölçümleri (§4.1) kabul adayı için etki analiziyle değil, yeniden ölçümle
doğrulanır.

---

## 2. Kapsam ve yöntem

### 2.1 Doğrulama yöntemleri

`TEC.9-dogrulama/YAKLASIM.md` §3'te tanımlıdır.

| Yöntem | Kanıt | Bu çevrimde |
|---|---|---|
| **Test** | Otomatik test (birim, entegrasyon, bileşen, uçtan uca); CI'da her PR'da çalışır | 75 SYG |
| **Analiz** | UAT'de ölçüm; yazılı rapor | 4 SYG ([performans ölçüm raporu](2026-11-10-t1-performans-olcumu.md)) |
| **İnceleme** | Kayıtların bir ölçüte karşı gözden geçirilmesi | 1 SYG (065, kabulde) |
| **Gösterim** | Davranışın çalışan sistemde gösterilmesi | — |

### 2.2 Kanıtın nasıl bulunduğu

Tablodaki kanıt sütunu, gereksinim kimliğini anan test dosyalarından üretildi. Eşleme,
CI'daki izlenebilirlik denetiminin (`requirement-traceability-check.mjs`, 5. denetim)
kullandığı aynı kuraldır: aralıklar ("…", "–") ve virgüllü kısaltmalar açılır. Bir test
dosyası birden fazla gereksinimi doğrulayabilir; dörtten fazla dosya varsa ilk dördü
gösterilir.

İki mimari testi SYG'leri **gerekçe** olarak anar ama o davranışı doğrulamaz; tabloda
gösterilmez:
- `LayerDependencyTests` (modül bağımlılık istisnalarının gerekçesi: 001, 002, 038, 042, 046, 047, 069, 072);
- `RequirementBackwardScopeTests` (dedektörün öz sınamasındaki örnek kimlik).

Bu iki sınıf çıkarıldığında kanıtsız kalan Test yöntemli SYG yoktur.

Uçtan uca senaryolar (`e2e/*.spec.ts`) izlenebilirlik denetiminin taradığı dosyalar
arasında değildir. Bu yüzden tabloda kanıt olarak yalnızca not sütununda anılırlar.

### 2.3 Sonucun anlamı

"✅ Geçti": gereksinimi anan testlerin tamamı yukarıdaki CI çalışmasında (`104948f`) geçti.
CI çalışmasının kayıtları GitHub'da 90 gün saklanır; kanıt özeti bunun kalıcı kaydıdır
(#136).

---

## 3. Zorunlu test türleri (ADR-0011 §2)

| Tür | Durum | Kanıt |
|---|---|---|
| İş kuralı birim testleri | ✅ | Domain 241, Application 371 (T3 `v0.2.0`: 142, 282) |
| API entegrasyon testleri (ana akış ve doğrulama hataları) | ✅ | 471 entegrasyon testi; gerçek PostgreSQL 17 (Testcontainers) |
| Yetki sızıntısı testi | ✅ | Kapsam dışı ve var olmayan kişi aynı `404`'ü alır (SYG-PERS-051): `PersonCardApiTests`, `PersonListApiTests`, `EmploymentHistoryApiTests`, `EmploymentOrderApiTests` (#424), `EmergencyContactsApiTests`, `EmploymentDutiesApiTests`, `MarriageApiTests`, `CorrectionsApiTests`. Alan görünürlüğü: `PersonFieldVisibilityTests`, `PersonExportFieldsTests`. Her iznin onaylı bir gereksinime dayandığı: `RequirementBackwardScopeTests` (#395). Uçtan uca senaryo 2 ve 13 |
| Maskeleme testi | ✅ | `MaskingDestructuringPolicyTests` (gerçek Serilog hattının JSON çıktısı okunur, ADR-0009 §4); `PersonalDataKeyStartupTests` (anahtar değeri günlüğe yazılmaz, SYG-PERS-061); `DataClassificationTests` (T1'in her alanı sınıflandırılmış, SYG-PERS-067); kişisel veri içermeyen e-postalar: `PersonnelSyncAlertsTests` (SYG-PERS-012), `CorrectionsApiTests` (SYG-PERS-047) |
| Ön yüz bileşen testleri | ✅ | 386 test (T3 `v0.2.0`: 247) |
| Uçtan uca test (Playwright) | ✅ | 15 personel senaryosu: liste ve arama, rolsüz kullanıcı, "İK'ya bildir", dışa aktarma, veri kalitesi, senkronizasyon, acil durum kişisi, referans veri, görev, Profilim, evlilik bilgisi, denetim kayıtları, TCKN ve geçiş kuralı, süzgeçler, telefon (360 px). Ayrıca 7 kimlik senaryosu |

---

## 4. Ek doğrulamalar

### 4.1 Performans (Analiz)

[Performans ölçüm raporu](2026-11-10-t1-performans-olcumu.md) 0.4, UAT sunucusunda,
`v0.2.0-89-g6dbe9d5` ile:

| KPÖ | SYG | Hedef | Sonuç |
|---|---|---|---|
| KPÖ-PERS-1 — liste sayfası | 076 | p95 < 2 sn | p95 **0,178 sn** (2.351 ölçüm, hatasız) |
| KPÖ-PERS-2 — kişi kartı | 077 | p95 < 2 sn | p95 **0,045 sn** (2.386 ölçüm) |
| KPÖ-PERS-3 — senkronizasyon | 078, 013 | < 2 dk; kişi ve istihdam adımı < 60 sn | iş günü p95 **1,16 sn** (40 çalışma) |
| KPÖ-PERS-4 — fotoğraf özeti sorgusu | 078, 014 | < 10 sn | **0,36 sn**; 144.732 LOB mantıksal okuma |
| KPÖ-PERS-5 — kan grubu süzgeçli liste | 079 | p95 < 2 sn | p95 **0,249 sn**, en kötü durum verisiyle |

- **`18b7611` için geçerlilik (1.x):** Üretim kodu ölçülen sürümle aynıydı; ölçüm yinelenmedi. Gerekçe bir etki analiziydi, yeni ölçüm değildi.
- **KPÖ-PERS-3 sürekliliği (1.x):** UAT'de 09.11 21:30 – 15.11 09:40 UTC arasında 533 zamanlanmış çalışmanın hepsi "uyarılarla tamamlandı"; ortalama 1,07 sn, en uzun 4,34 sn (hedef 2 dk). Uyarıların kaynağı LOGO veri kalitesidir.

**Kabul adayı için (2.0).** `104948f`'in üretim kodu ölçülen `6dbe9d5`'ten farklıdır (§1.2):
- Liste ve kart sorgusu esas sicili elle sıraya göre seçer (#424).
- Kart, tarihçeyi LOGO görevlendirme geçmişinden gösterir (#425, #432).
- Senkronizasyon her çalışmada `LH_001_ASSIGN`'ı da okur (#425, #432).

Bu yüzden ölçümler şöyle ele alınır:

| KPÖ | Kabul adayında | Durum (18.11.2026) |
|---|---|---|
| KPÖ-PERS-1, 2, 5 | Yük betikleriyle (`tools/load-test/`, #397) UAT'de, `v0.3.0-rc.1` imajıyla yinelenir | ✅ **Yinelendi (2.1, 18.11.2026 19:10–19:41 UTC):** üçü de hedefin çok altında, hatasız; sonuçlar aşağıda ve [performans ölçüm raporu](2026-11-10-t1-performans-olcumu.md) §3.4'te |
| KPÖ-PERS-3 | Çalışma kayıtlarından okunur | UAT'de `1eaee8f` kurulumundan sonra (17.11 20:22 – 18.11 07:37 UTC) 46 zamanlanmış çalışmanın hepsi "uyarılarla tamamlandı"; ortalama 1,30 sn, p95 1,59 sn, en uzun 1,67 sn. İş günü (08.00–18.00) 11 çalışma, p95 1,41 sn. İlk çalışma dönemleri LOGO geçmişiyle eşitleyen çalışmadır. Hedef 2 dk; üretim kodu kabul adayıyla aynı (§1.2) |
| KPÖ-PERS-4 | Fotoğraf özeti sorgusu değişmedi (`HASHBYTES` sorgusu aynı; yalnızca esas kartın seçimi elle sırayı kullanıyor) | Yinelenmez; 0,36 sn geçerli |

**Kabul adayında yeniden ölçüm (2.1).** Ölçüm koşulları:
- UAT sunucusunda ayrı, sentetik yığın (`dsg-hrms-yuk`).
- `v0.3.0-rc.1` (`42d62bf`) imajları ve aynı commit'in yük betikleri.
- Sentetik veride 1.386 kişi, 573 aktif (UAT'nin güncel toplamı 1.381 / 568 ile uçtan uca tohumu).
- 20 sanal kullanıcı, senaryo başına 10 dakika.

| KPÖ | SYG | Hedef | `6dbe9d5` (10.11) | `v0.3.0-rc.1` (18.11) |
|---|---|---|---|---|
| KPÖ-PERS-1 — liste sayfası | 076 | p95 < 2 sn | 0,178 sn | p95 **0,133 sn** (2.354 ölçüm, 0 hata) |
| KPÖ-PERS-2 — kişi kartı | 077 | p95 < 2 sn | 0,045 sn | p95 **0,049 sn** (2.383 ölçüm, 0 hata) |
| KPÖ-PERS-5 — kan grubu süzgeçli liste | 079 | p95 < 2 sn | 0,249 sn | p95 **0,194 sn** (2.345 ölçüm, 0 hata), en kötü durum verisiyle |

#424'ün esas sicil seçimi ve #425/#432'nin görevlendirme tarihçesi liste ve kart süresini
ölçülebilir biçimde artırmadı. Kartta +4 ms ölçüm farkı içindedir. Liste ve kan grubu
senaryoları önceki ölçümden kısa çıktı; fark aynı donanımdaki dalgalanma kadardır,
iyileşme olarak yorumlanmaz.

### 4.2 Doğrulama kaçağı (K6)

T1'de 5 ürün hatası bulundu (#306, #315, #338, #357, #373). Dördü CI'dan geçti; inceleme
veya yerel denemede, gerçek veriyle bulundu. #373 #322'den beri `main`'deydi; #371'in yeni
uçtan uca senaryosu onu #371 birleşmeden önce yakaladı. Her hata için "neden yakalanmadı"
yanıtı hata kaydında yazılıdır (#395).

| Ortak neden | Hatalar | Kapatan önlem |
|---|---|---|
| Test verisi gerçek verideki kalıbı içermiyordu: "I" geçen ad, EXIF yön etiketi, ayrılmış sicili olan aktif kişi | #306, #315, #338 | Her hatada regresyon testi |
| Test davranışın yalnızca varlığını sınıyordu (kayıttan veya bildirimden sonra yenileme) | #357, #338 | Her hatada regresyon testi; uçtan uca senaryo 10 |
| Ekranı değiştiren PR onaydan önce çalışan uygulamada denenmiyordu | 4 hata | `KR-145`: PR şablonunda yerel deneme maddesi, CI denetler (#395) |

Bu, "doğrulama ürünü doğru yaptığımızı gösterir" ifadesinin sınırını gösterir. CI'ın
geçmesi, test verisinin gerçek veriyi temsil ettiği ölçüde kanıttır.

**G2'den sonra (2.0).** 15–16.11.2026'da üç ürün hatası daha bulundu; üçü de CI'dan geçmişti.
"Neden yakalanmadı" yanıtları hata kayıtlarındadır.

| Hata | Bulunduğu yer | Neden yakalanmadı | Kapatan önlem |
|---|---|---|---|
| #419 | Prova öncesi plan–kod karşılaştırması | Ekranlar arası önbellek yenilemesi her ekranda elle yazılıyor; #357'de yalnızca görev ekranı düzeltilmişti | Referans veri ekranı personel sorgu önekinin tamamını yeniler; test yenilenen anahtarı denetler |
| #422 | Yerel ortamda gerçek bir LOGO ve SMTP kesintisi (15.11.2026) | Doğrulama kodu için yazılan "iki denemeden sonra vazgeç" kuralı uyarı e-postasına olduğu gibi uygulanmıştı; test vazgeçmeyi doğru davranış olarak sınıyordu | İşlemsel olmayan iletiler ertelenip yeniden denenir (ADR-0012 §5); regresyon testi |
| #423 | UAT, kabul hazırlığı (kabul planı §4) | Kabul planındaki madde ortam dosyasına bakılarak işaretlenmişti; çalışan uygulamanın gördüğü liste denetlenmedi | İK adresi izin listesi dışındaysa sağlık ucu gösterir; runbook'ta ortam dosyası değişikliğinin uygulanışı |

Üçü de kabul oturumundan önce, prova hazırlığında bulundu. Prova ve hazırlığı, kabulde çıkacak
bulguları öne çekmek için yapıldı (#399, K6 = 5).

### 4.3 Dar ekran (SYG-PERS-073)

T3'te dar ekran ölçümü elle yapılmıştı (Edge başsız). T1'de ölçüm uçtan uca senaryo 15'te
otomatiktir ve her PR'da çalışır (AN-28). Senaryo, 360 × 740 dokunmatik ekranda personel
listesini, süzgeç panelini, kişi kartını, Profilim'i ve "İK'ya bildir"i ekran durulana
kadar ölçer:
- sayfa yatay kaymaz;
- hiçbir görünür öğe sağ kenarı aşmaz;
- görünür her dokunma hedefi en az 44 × 44 pikseldir.

`18b7611`'de ve `104948f`'te geçti.

### 4.4 SYG-PERS-065 — İnceleme satırı (kabul oturumunda)

**Gereksinim:** Kan grubunu görme yetkisi veren role (`personnel.person.view_sensitive`)
bir kullanıcı atanmadan önce gizlilik taahhüdü alınır ve kaydı tutulur. Bu, sistem dışında
yürütülen bir kurum kontrolüdür (AN-18; BK-29 §3.1).

**Yöntem:**
1. Kabul oturumunda, izni taşıyan rollerin aktif üyeleri UAT'den listelenir. Liste ekranda gösterilir; depoya ve rapora yazılmaz.
2. İK, her üye için taahhüt kaydını kendi kayıtlarında gösterir.
3. Karşılaştırmanın sonucu yalnızca **sayı ve sonuç** olarak bu satıra ve kabul formuna yazılır. Kişi adı depoya girmez.

**Uygunluk ölçütü:** Taahhüdü olmayan aktif üye yok. Varsa sonuç "uygun değil" olarak
yazılır ve üyenin hesabı taahhüt alınana kadar İK hesap işlemleri ekranından gerekçeyle
pasife alınır (SYG-KMLK-057). Rol yönetim ekranı T4'te gelir; `uat-ik-rolu-ata.sh` yalnızca
rol atar, kaldırmaz.

**Ön sayım (15.11.2026, UAT; yalnızca sayılar):**

| Rol | İzni taşıyor | Aktif üye |
|---|---|---|
| İK Kimlik İşlemleri (`hr-identity-operations`) | ✅ | 4 |
| Sistem Yöneticisi (`system-administrator`) | ✅ | 1 |
| **Toplam** (farklı hesap) | | **5** |

`KR-139` (8) (13.11.2026): Sistem Yöneticisi ve İK personeli dahil laboratuvarda çalışan
bütün personelin gizlilik taahhüdü vardır ve İK biriminde saklanır; kabul incelemesi bu
kayıtlarla yapılır. Karar karşılaştırmanın yerine geçmez: gereksinim, rol üyesi bazında
karşılaştırma ister.

**Sonuç (kabul oturumu, 08.12.2026):** Uygun. Kabul formu §3.1 (`TEC.11-gecerleme/kayitlar/2026-12-08-t1-kabul-formu.md`).

| Tarih | Karşılaştırılan aktif üye | Taahhüdü olan | Eksik | Sonuç | Yapan |
|---|---|---|---|---|---|
| 08.12.2026 | 5 (İnsan Kaynakları, Sistem Yöneticisi) | 5 | 0 | Uygun | İK ve Bilgi İşlem, kabul oturumunda |

**Üretimde:** Üretim rolleri geçişte yeniden atanır. Karşılaştırma bu yüzden üretime
geçişte de yapılmalıdır (TEC.10 geçiş planına madde; §6 madde 2).

---

## 5. G2 kapı kaydı — "Geliştirme tamam"

**Kapı:** G2 (proje planı §3.1). **Karar veren:** Bilgi İşlem. **Ölçüt:** ADR-0011 §6'daki CI
kalite kapıları.

### 5.1 İlk kayıt — `18b7611` (15.11.2026)

> **Not:** ADR-0011 §6 kapıların tek listesidir, ama 15.10.2026'dan sonra eklenen veya
> değişen dokuz kapıyı göstermiyor (#413). Bu tablo kapıları, `18b7611`'de CI'da
> **gerçekte çalıştıkları** hâliyle sayar. Listede olmayanlar ayrı satırdadır.

| Kapı (ADR-0011 §6) | Durum | Kanıt |
|---|---|---|
| A1 Derleme ve statik analiz (uyarı yok) | ✅ | CI 43700811853 "Derleme, test ve kapsam" |
| A2 Biçim (backend) | ✅ | Aynı iş |
| A3 Backend testleri | ✅ | 1.281 geçti, başarısız yok ([CI kanıt özeti](../kayitlar/2026-11-15-v0.2.0-103-g18b7611-ci-kanit-ozeti.md)). Mimari testi 139: katman ve modül sınırları; ayrıca geri yön kapsamı (#395) ve kısa alt dize denetimi (#404) |
| A4 Kapsam eşiği (genel %75, Domain %90) | ✅ | %91,3 / %98,7 |
| A5 Ön yüz bağımlılık güvenliği | ✅ | `npm audit --audit-level=moderate` (`KR-143`; ADR'deki "yüksek ve üstü" bayat, #413) |
| A6–A12 Ön yüz: biçim, logo, lint, tip, test ve kapsam (%84,2 ≥ %70), derleme, üretilen API tipleri | ✅ | CI "Frontend - lint, test ve derleme"; 383 test |
| A13 Migration kontrolü | ✅ | CI "Bekleyen model değişikliği yok" |
| A14 Bağımlılık güvenliği (backend) | ✅ | CI "Güvenlik açığı olan paket yok" |
| A15 Konteyner taraması (trivy) | ✅ | CI (api, web) |
| A16 Sır taraması (gitleaks) | ✅ | CI |
| A17 Uçtan uca testler | ✅ | CI "Uçtan uca testler": 22/22 |
| A18 API sözleşmesi | ✅ | API sözleşme denetimi 43700811805 |
| A19–A30 PR denetimleri (başlık, dal, milestone, issue, etiket, atlanamaz maddeler, boyut, değişiklik talebi onayı, geçmiş satırı, belge tutarlılığı, gereksinim izlenebilirliği) | ✅ | Her PR'da; `18b7611`'i getiren PR #412'de 10/10 geçti |
| Listede olmayan kapılar (#413): PR şablon uyumu ve yerel deneme (#390, #395), değişiklik talebinde rol (#387), ADR ve tahsis denetimleri (#389, #392), örnek ortam ve yığın (#391), hata kaydında etiket (#393) | ✅ | Aynı PR denetimlerinde ve `issue-label-check.yml`'de çalışıyor |
| B1 Dal Koruma Denetimi | ✅ | 14.10–15.11.2026: 99 çalışmanın 99'u başarılı; onaysız birleştirme veya PR'sız commit kaydı yok |
| B2–B3 `main` kırmızı denetimi, sağlık taraması | ✅ | T1'deki 6 `main` başarısızlığının 6'sı kayda girdi ve kapandı ([bakım eğilim raporu](../../TEC.13-bakim/raporlar/2026-11-14-t1-bakim-egilim-raporu.md)) |
| C1 Kod gözden geçirme | ✅ | Her PR'da onay yorumu, B1 ile denetleniyor (`KR-096`) |
| Gereksinim izlenebilirliği: SYG kanıtı | ✅ | PG → SYG → test, CI'da; 79 SYG'nin 79'unun kanıtı var (bu raporla; §7) |

**Önerilen karar: GEÇTİ.**
- Otomatik kapıların tamamı `18b7611`'de geçti.
- 79 SYG'nin 78'i doğrulandı. SYG-065'in doğrulaması gereksinim gereği kabul oturumundadır (§4.4); G2'yi engellemez. T3'teki gösterim yöntemli gereksinimler de böyleydi.
- #413 belge uygunsuzluğudur; kapıların çalışmasını etkilemez.

Karar, bu raporu getiren PR'ın Doğuş Uçanok tarafından onaylanmasıyla kayda geçer
(`KR-096`); PR onaylanmadan birleşirse bu satır geçersizdir.

| Karar | Tarih | Karar veren | Kapsam |
|---|---|---|---|
| **GEÇTİ** | 15.11.2026 | Doğuş Uçanok (Bilgi İşlem), bu PR'ın onayıyla (`KR-096`) | `main` @ `18b7611`; `SYG-PERS` 0.29, 79 madde |

### 5.2 Yeniden kayıt — kabul adayı, `104948f` (18.11.2026)

G2'den sonra dört değişiklik talebi ve dört düzeltme geldi (§1.1). TEC.9 YAKLAŞIM §2.2 madde 4
gereği G2, kabul adayı etiketlenmeden önce yeniden kaydedilir. Ölçüt ADR-0011 §6'nın 0.10
sürümüdür. Liste 15.11.2026'dan beri CI'da denetlendiği için (#413) "listede olmayan kapı"
satırı artık yoktur.

| Kapı (ADR-0011 §6) | Durum | Kanıt |
|---|---|---|
| A1–A4 Backend: derleme ve statik analiz, biçim, testler, kapsam eşiği | ✅ | CI 44259012627 "Derleme, test ve kapsam": 1.331 test geçti, başarısız yok; mimari testi 140; kapsam %91,2, Domain %98,2 ([CI kanıt özeti](../kayitlar/2026-11-18-v0.2.0-114-g104948f-ci-kanit-ozeti.md)) |
| A5 Ön yüz bağımlılık güvenliği | ✅ | `npm-audit-gate.mjs --audit-level=moderate`: orta ve üstü açık yok; bir süreli istisna var: `picomatch` GHSA-fc5q-39xc-vjpf. Paket yalnızca geliştirme araçlarında, yamalı sürümü yok; istisna 18.12.2026'ya kadar (`KR-149`, #434) |
| A6–A12 Ön yüz: biçim, logo, lint, tip, test ve kapsam, derleme, üretilen API tipleri | ✅ | CI "Frontend - lint, test ve derleme": 386 test; satır kapsamı %84,2 (eşik %70) |
| A13 Migration kontrolü | ✅ | CI "Bekleyen model değişikliği yok" |
| A14 Bağımlılık güvenliği (backend) | ✅ | CI "Güvenlik açığı olan paket yok" |
| A15 Konteyner taraması (trivy) | ✅ | CI (api, web) |
| A16 Sır taraması (gitleaks) | ✅ | CI |
| A17 Uçtan uca testler | ✅ | CI "Uçtan uca testler": 22/22 |
| A18 API sözleşmesi | ✅ | API sözleşme denetimi 44259012604 |
| A19–A33 PR denetimleri | ✅ | Her PR'da; `104948f`'i getiren PR #436'da geçti |
| B1 Dal Koruma Denetimi | ✅ | 14.10–18.11.2026: 110 çalışmanın 110'u başarılı; onaysız birleştirme veya PR'sız commit kaydı yok |
| B2–B3 `main` kırmızı denetimi, sağlık taraması | ✅ | G2'den sonra `main` bir kez kırmızıya döndü (`1eaee8f`, 17.11.2026). Kod değişmeden yayımlanan yamasız `picomatch` açığı ön yüz bağımlılık kapısını düşürdü. B2 #434'ü açtı; #436 ile kapandı ve `main` `104948f`'te yeşil. Aynı gün UAT'ye kırmızı `main`'den kurulum yapıldı; dağıtım betiği artık CI sonucuna bakıyor (`KR-150`). Sağlık taraması `104948f`'te başarılı (44259703762) |
| B4 Hata kaydı etiketleri | ✅ | G2'den sonraki altı `[HATA]` kaydının (#419, #420, #422, #423, #430, #434) altısında `tur:hata`, `surec:TEC.13` ve öncelik var |
| C1 Kod gözden geçirme | ✅ | Her PR'da onay yorumu, B1 ile denetleniyor (`KR-096`) |
| Gereksinim izlenebilirliği: SYG kanıtı | ✅ | PG → SYG → test, CI'da; 80 SYG'nin 80'inin kanıtı var (§7) |

**Önerilen karar: GEÇTİ.**
- Otomatik kapıların tamamı `104948f`'te geçti.
- 80 SYG'nin 79'u doğrulandı. SYG-065'in doğrulaması gereksinim gereği kabul oturumundadır (§4.4).
- G2'den sonra gelen değişiklik talepleri ve düzeltmeler rapora işlendi (§1.1); kanıtları `104948f`'te geçti. #420'nin iki gereksinimi genişletilmiş testle yeniden sayıldı (§6 madde 8).
- **Koşul:** KPÖ-PERS-1, 2 ve 5 kabul adayında, kabul oturumundan önce yeniden ölçülür (§4.1). Bir hedef aşılırsa bu karar yeniden açılır ve kabul oturumu sonuç kapanana kadar yapılmaz.
- A5 istisnası üretim imajını etkilemez: paket üretim ağacında yok ve trivy temiz.

Karar, bu raporu getiren PR'ın Doğuş Uçanok tarafından onaylanmasıyla kayda geçer
(`KR-096`); PR onaylanmadan birleşirse bu satır geçersizdir.

| Karar | Tarih | Karar veren | Kapsam |
|---|---|---|---|
| **GEÇTİ** (koşullu: KPÖ yeniden ölçümü) | 18.11.2026 | Doğuş Uçanok (Bilgi İşlem), bu PR'ın onayıyla (`KR-096`) | `main` @ `104948f` ve ondan yalnızca belge farkıyla ayrılan `v0.3.0-rc.1`; `SYG-PERS` 0.35, 80 madde |

**Koşulun sonucu (2.1):** KPÖ-PERS-1, 2 ve 5, `v0.3.0-rc.1` ile yeniden ölçüldü. Üçü de hedefi
karşılıyor (§4.1), bu yüzden karar yeniden açılmadı. Koşul, bu sürümü getiren kayıt PR'ının
onayıyla kapanır (`KR-096`).

---

## 6. Açık noktalar

| # | Nokta | Etki | İzleme |
|---|---|---|---|
| 1 | ~~SYG-PERS-065'in karşılaştırması kabul oturumunda yapılır~~ | **Kapandı (2.2):** 08.12.2026 kabul oturumunda yapıldı; 5 aktif üyenin 5'inde taahhüt var, sonuç uygun (§4.4) | #481 |
| 2 | Üretimde rol üyeleri yeniden atanır | 065 karşılaştırması üretim geçişinde yinelenmeli | TEC.10 geçiş planı (T1 kabulünden sonra) |
| 3 | ~~SYG-PERS-011 ve SYG-KMLK-012 şema denetimini "üretimde günde bir kez" diye tanımlıyor. Kod denetimi **her senkronizasyon çalışmasından önce**, yani 15 dakikada bir yapıyor (`PersonnelSyncService`); ADR-0003 de her çalışmadan önce yetki denetimini anlatır | Davranış PG-PERS-08'i ("günlük olarak denetlenir") fazlasıyla karşılar ve testler geçer; yalnızca SYG metni koddan farklı. Metin "en az günde bir kez; uygulamada her çalışmadan önce" olarak netleştirilmeli~~ | **Kapandı (1.1):** iki SYG kodla aynı yazıldı, periyot `PRM-ENT-07`; zamanlanmış ve elle tetiklenen çalışma için test eklendi | #415 |
| 4 | ~~Rapor `18b7611`'i kapsar, kabul adayını değil~~ | **Kapandı (2.0):** rapor `104948f` için güncellendi, G2 yeniden kaydedildi (§5.2). Etiketin commit'i ve CI kanıt özeti A9 kayıt PR'ında bağlanır | #399 |
| 5 | ~~ADR-0011 §6 kapı listesi bayat~~ | **Kapandı (1.2):** liste güncellendi ve CI'daki belge tutarlılığı denetimine bağlandı | #413 |
| 6 | KPÖ ölçümü TLS'siz ve ağ gecikmesiz yapıldı | Pay ≥ 8 kat; kurum ağındaki tarayıcı birkaç on milisaniye ekler | Performans raporu §3.3 |
| 7 | CI kayıtları 90 gün saklanıyor | Ham test kanıtı kaybolur; kanıt özeti kalıcı kayıttır | #136 |
| 8 | Provadan önceki plan–kod–gereksinim karşılaştırmasında (15.11.2026) iki gereksinimin kabul kriteri testte eksik bulundu: SYG-PERS-031 metni bütün sütunlarda sıralama diyordu, uygulama yalnızca Ad ve Soyad sıralıyor; SYG-PERS-028 testi PG-PERS-38'in 10 yıl eşiğini kurmuyordu | §7'deki iki "Geçti" sonucu dar kanıta dayanıyordu. Düzeltme: SYG-PERS-031 uygulanan davranışa daraltıldı (AN-31, kabul planı T-14); test 12 yıl önce ayrılan kişiyle 10 ve 15 yıl sınırını sınıyor. Kabul adayının G2 kaydında yeniden sayılır. **Kapandı (2.0):** iki gereksinim `104948f`'te genişletilmiş testle geçti (§7) | #420 |
| 9 | ~~KPÖ-PERS-1, 2 ve 5 önceki üretim koduyla (`6dbe9d5`) ölçüldü~~ | **Kapandı (2.1):** `v0.3.0-rc.1` ile yinelendi; p95 0,133 / 0,049 / 0,194 sn, hatasız (§4.1) | #399 |
| 10 | ~~Ön yüz bağımlılık kapısında süreli istisna (`picomatch`, yamasız açık)~~ | **Kapandı (2.1):** GitHub duyuruyu 18.11.2026'da geri çekti. Kapı istisnayı bayat bulup `main`'i düşürdü ve istisna silindi; istisna listesi boş. `v0.3.0-rc.1`'in CI'ı çekilmeden önce, istisnayla geçmişti | #443 (`KR-149`) |

---

## 7. Gereksinim bazında doğrulama

| SYG | Gereksinim (özet) | Yöntem | Kanıt | Sonuç |
|---|---|---|---|---|
| SYG-PERS-001 | Personel ekranları ve uçları yalnızca HRMS veritabanından okur; istek sırasında LOGO'ya… | Test | `PersonnelLogoIndependenceApiTests` | ✅ Geçti |
| SYG-PERS-002 | T1'in eklediği bütün LOGO sorguları, T3'ün salt okunur bağlamından ve… | Test | `LogoReadOnlyAccessTests` | ✅ Geçti |
| SYG-PERS-003 | T3 alanlarına ek olarak senkronize edilen alanlar yalnızca şunlardır. Kişi: cinsiyet… | Test | `LogoFieldScopeTests`, `LogoReadOnlyAccessTests`, `PersonnelDetailsSynchronizerTests`, `PersonnelSyncStoreTests` +1 | ✅ Geçti |
| SYG-PERS-004 | Din bilgisi (`RELIGION`) ve sağlık tabloları (`LH_001_HEALTH`) okunan alan listesinde… | Test | `LogoFieldScopeTests`, `LogoReadOnlyAccessTests` | ✅ Geçti |
| SYG-PERS-005 | Kan grubu yalnızca ortam yapılandırması `Logo:SyncSpecialCategoryData` açıkken okunur.… | Test | `LogoFieldScopeTests`, `LogoReadOnlyAccessTests`, `PersonnelDetailsSynchronizerTests`, `PersonnelSyncStoreTests` | ✅ Geçti |
| SYG-PERS-006 | LOGO'dan gelen alanlar için hiçbir yazma ucu ve ekranda düzenleme denetimi yoktur.… | Test | `PersonnelWriteBoundaryTests` | ✅ Geçti |
| SYG-PERS-007 | Yeni alanlar T3'ün periyodik çalışmasında, aynı periyotla senkronize edilir (varsayılan… | Test | `ParameterCatalogTests`, `PersonnelSyncStoreTests`, `PersonnelWriteBoundaryTests` | ✅ Geçti |
| SYG-PERS-008 | "Senkronizasyon durumu" ekranı son çalışmaları sayfalı listeler: başlangıç ve bitiş… | Test | `PersonnelSyncRunsApiTests`, `PersonnelWriteBoundaryTests`, `SyncRunsPage.test.tsx` | ✅ Geçti |
| SYG-PERS-009 | `personnel.sync.create` izni olan kullanıcı ekrandaki düğmeyle senkronizasyonu… | Test | `AccessControlApiTests`, `PersonnelSyncRunsApiTests`, `SyncRunsPage.test.tsx` | ✅ Geçti |
| SYG-PERS-010 | Personel listesinde ve kişi kartında "Son senkronizasyon" olarak son başarılı… | Test | `PersonCardPage.test.tsx`, `PersonListPage.test.tsx`, `PersonnelSyncStoreTests`, `SyncFreshness.test.tsx` +1 | ✅ Geçti |
| SYG-PERS-011 | Şema denetimi T1'in okuduğu altı tabloyu kapsar: `LH_001_FAMILY`, `LH_001_PERIDINF`,… | Test | `LogoFieldScopeTests`, `PersonnelSyncServiceTests` | ✅ Geçti — her senkronizasyon çalışmasından önce (#415); altıncı tablo `LH_001_ASSIGN` (#425) |
| SYG-PERS-012 | Şema sapması bulunduğunda veya senkronizasyon başarısız olduğunda, parametrede tanımlı… | Test | `NotificationBell.test.tsx`, `PersonnelSyncAlertsTests`, `PersonnelSyncServiceTests`, `PersonnelSyncStoreTests` | ✅ Geçti — #344 metniyle (e-posta da gider) |
| SYG-PERS-013 | Bir senkronizasyon çalışmasında önce kişi ve istihdam adımı tamamlanır ve kaydedilir… | Test | `PersonnelSyncStoreTests` | ✅ Geçti |
| SYG-PERS-014 | Fotoğraf yalnızca LOGO'daki özeti (HASHBYTES('SHA2_256', CAST(LDATA AS… | Test | `LogoFieldScopeTests`, `LogoReadOnlyAccessTests`, `PersonnelPhotoSynchronizerTests`, `PersonnelSyncStoreTests` +1 | ✅ Geçti |
| SYG-PERS-015 | Aynı TCKN'ye sahip bütün siciller tek kişiye bağlanır; kişi listede bir kez görünür… | Test | `PersonListApiTests` | ✅ Geçti |
| SYG-PERS-016 | TCKN'si boş veya geçersiz LOGO kartı kişi olarak oluşturulmaz; kişi listesinde yoktur… | Test | `DataQualityApiTests` | ✅ Geçti |
| SYG-PERS-017 | Birden fazla istihdamı olan kişinin kartında her istihdam bir sekmedir. Sekme… | Test | `EmploymentOrderApiTests`, `EmploymentRankingTests`, `PersonCardPage.test.tsx`, `PersonnelDetailsSynchronizerTests` | ✅ Geçti — #424 metniyle (esas sicilde elle sıra) |
| SYG-PERS-018 | Firma (#284), şube, birim, ünvan kodu, statü ve SGK meslek bilgisi istihdama bağlı ve… | Test | `AssignmentMirrorTests`, `LogoFieldScopeTests`, `LogoReadOnlyAccessTests`, `PersonnelSyncStoreTests` | ✅ Geçti — #284, #425 ve #432 metniyle (dönemler LOGO görevlendirme geçmişinin yansıması) |
| SYG-PERS-019 | Aynı istihdamda tarih aralıkları çakışamaz ve en fazla bir açık kayıt bulunur; boş veya… | Test | `ApplicationRoleTests`, `DutyField.test.tsx`, `EmploymentDutiesApiTests`, `PersonnelSyncServiceTests` +1 | ✅ Geçti |
| SYG-PERS-020 | Kişi kartının her istihdam sekmesinde firma, şube, birim, ünvan ve görev tarihçesi… | Test | `EmploymentHistoryApiTests`, `EmploymentHistoryDialog.test.tsx`, `PersonCardPage.test.tsx` | ✅ Geçti — #425 metniyle (tarihçe işe giriş tarihinden; yalnızca değişiklik) |
| SYG-PERS-021 | İstihdam bittiğinde (çıkış tarihi senkronize edildiğinde) o istihdamın atamasının son… | Test | `AssignmentMirrorTests`, `DutyTimelineTests`, `PersonnelSyncStoreTests`, `PersonnelWriteBoundaryTests` | ✅ Geçti — #432 metniyle (son dönem çıkışın ertesi günü) |
| SYG-PERS-022 | Birden fazla sicili olan kişi (`KR-126`, `KR-130`): kişi, en az bir aktif sicili varsa… | Test | `EmploymentOrderApiTests`, `PersonListApiTests`, `PersonListFilterApiTests` | ✅ Geçti — #321 ve #424 metniyle (esas sicil: elle sıra, yoksa en eski işe giriş) |
| SYG-PERS-023 | Personel listesi kart ızgarası olarak açılır. Kartta fotoğraf (SYG-PERS-040), ad soyad… | Test | `PersonListApiTests`, `listState.test.ts` | ✅ Geçti |
| SYG-PERS-024 | Kişi kartında gösterilen her alan için bir süzgeç vardır. Süzgeç türü alana göredir… | Test | `PersonListFilterApiTests`, `PersonListPage.test.tsx` | ✅ Geçti |
| SYG-PERS-025 | Çoklu seçimli bir süzgeçte seçilen değerlerden herhangi birine uyan kayıtlar gelir… | Test | `PersonListFilterApiTests`, `listState.test.ts` | ✅ Geçti |
| SYG-PERS-026 | Süzgeç listesi, sıralama seçenekleri ve dışa aktarma alanları görünürlük politikasından… | Test | `PersonListFilterApiTests`, `PersonListPage.test.tsx` | ✅ Geçti |
| SYG-PERS-027 | Liste varsayılan olarak yalnızca aktif kişileri gösterir. Çalışma durumu süzgecinin… | Test | `PersonListApiTests`, `PersonListPage.test.tsx` | ✅ Geçti |
| SYG-PERS-028 | Ayrılan kişi, son çıkış tarihinden itibaren parametredeki süre (yıl) boyunca listede ve… | Test | `PersonListApiTests` | ✅ Geçti — 10 ve 15 yıl sınırı 12 yıl önce ayrılan kişiyle (#420) |
| SYG-PERS-029 | Liste sayfalanır; toplam kayıt sayısı görünür. Varsayılan sayfa boyutu parametreden… | Test | `PersonListApiTests`, `listState.test.ts` | ✅ Geçti |
| SYG-PERS-030 | Hızlı arama kutusu tek terimle ad, soyad, sicil ve TCKN'de "içinde geçen" arama yapar.… | Test | `PersonListApiTests`, `SearchTextTests` | ✅ Geçti |
| SYG-PERS-031 | Liste varsayılan olarak ad, sonra soyad sırasıyla Türkçe alfabeye göre (ICU `tr-TR`)… | Test | `PersonListApiTests` | ✅ Geçti — 0.32 metniyle: tablo sıralaması Ad ve Soyad (#420) |
| SYG-PERS-032 | `personnel.person.export` izni olan kullanıcı, listenin süzgece uyan bütün kayıtlarını… | Test | `ExportDialog.test.tsx`, `PersonExportApiTests`, `PersonExportFieldsTests`, `PersonListPage.test.tsx` +1 | ✅ Geçti |
| SYG-PERS-033 | Her dışa aktarma kaydedilir: kim, ne zaman, biçim, süzgeç (korumalı süzgecin değeri… | Test | `PersonExportApiTests` | ✅ Geçti |
| SYG-PERS-034 | Kartın "Genel Bilgiler" bölümünde fotoğraf, ad, soyad, cinsiyet, doğum tarihi, yaş… | Test | `PersonCardApiTests`, `PersonCardPage.test.tsx` | ✅ Geçti |
| SYG-PERS-035 | Yaş doğum tarihinden ve bugünden hesaplanır, saklanmaz. Kişi doğum gününde bir yaş… | Test | `SeniorityAndAgeTests` | ✅ Geçti |
| SYG-PERS-036 | Evlilik tarihi ve "evlilik yardımı aldı / almadı" bilgisi HRMS'te tutulur. Girme… | Test | `MarriageActions.test.tsx`, `MarriageApiTests`, `PersonCardApiTests`, `PersonCardPage.test.tsx` +1 | ✅ Geçti |
| SYG-PERS-037 | "İletişim Bilgileri" bölümünde e-posta, telefon ve adres bulunur; kayıtlı olmayan… | Test | `PersonCardApiTests`, `PersonCardPage.test.tsx` | ✅ Geçti |
| SYG-PERS-038 | Her istihdam sekmesinin "Çalışma Hayatı" bölümünde şehir, firma, şube, birim, ünvanı… | Test | `PersonCardApiTests`, `PersonCardPage.test.tsx`, `ReferenceDefinitionsApiTests` | ✅ Geçti |
| SYG-PERS-039 | Kıdem süresi her istihdam için hesaplanır, saklanmaz. Aktif istihdamda süre bugüne… | Test | `PersonCardApiTests`, `PersonCardPage.test.tsx`, `SeniorityAndAgeTests` | ✅ Geçti |
| SYG-PERS-040 | Fotoğrafı olmayan kişide ad ve soyadın baş harflerinden oluşan yer tutucu gösterilir.… | Test | `PersonCardApiTests`, `PersonListApiTests`, `PersonListPage.test.tsx` | ✅ Geçti |
| SYG-PERS-041 | Fotoğraf ucu, kart ile aynı kapsam ve görünürlük kurallarına tabidir; kapsam dışı veya… | Test | `PersonCardApiTests`, `PersonCardPage.test.tsx` | ✅ Geçti |
| SYG-PERS-042 | Görev, istihdama bağlı ve tarih aralıklıdır. `personnel.person.update` izni olan… | Test | `DutyField.test.tsx`, `DutyTimelineTests`, `EmploymentDutiesApiTests`, `EmploymentHistoryApiTests` +1 | ✅ Geçti — #355 metniyle (kendi siciline görev) |
| SYG-PERS-043 | Bir kişiye birden fazla acil durum kişisi girilebilir: yakınlığı, adı, soyadı ve cep… | Test | `EmergencyContactTests`, `EmergencyContacts.test.tsx`, `EmergencyContactsApiTests`, `ProtectedPersonnelDataTests` | ✅ Geçti — #348 ve #355 metniyle (yakınlık referans veriden; kendisi girer) |
| SYG-PERS-044 | Her kullanıcı, rolü ve izni ne olursa olsun, menüdeki "Profilim" ile kendi kartını… | Test | `EmergencyContactsApiTests`, `EmploymentHistoryApiTests`, `PersonCardApiTests`, `PersonCardPage.test.tsx` | ✅ Geçti |
| SYG-PERS-045 | Kişi yalnızca kendi kartında "İK'ya bildir" ile bir düzeltme talebi oluşturur: alan… | Test | `CorrectionRequestTests`, `CorrectionsApiTests`, `PersonCardPage.test.tsx`, `PersonnelWriteBoundaryTests` +1 | ✅ Geçti |
| SYG-PERS-046 | Talep oluştuğunda, aynı veritabanı işleminde, İK (`hr-identity-operations`) ve Sistem… | Test | `CorrectionsApiTests`, `NotificationBell.test.tsx` | ✅ Geçti — #333 metniyle (Sistem Yöneticisi de alıcı) |
| SYG-PERS-047 | Parametrede bir İK adresi tanımlıysa bu adrese e-posta gönderilir; boşsa gönderilmez.… | Test | `CorrectionsApiTests` | ✅ Geçti |
| SYG-PERS-048 | `personnel.correction.view` izni olan kullanıcı talepleri listeler (durum süzgeciyle… | Test | `CorrectionRequestTests`, `CorrectionsApiTests`, `CorrectionsPage.test.tsx`, `PersonnelWriteBoundaryTests` | ✅ Geçti |
| SYG-PERS-049 | Önerilen kan grubu şifreli saklanır (SYG-PERS-060; AAD: talep tablosu, alan ve talebin… | Test | `CorrectionsApiTests` | ✅ Geçti |
| SYG-PERS-050 | Kişi okumaları tek bir kapsamlı sorgu bileşeninden geçer. Kapsam izinden türetilir… | Test | `PersonCardApiTests`, `PersonFieldVisibilityTests`, `PersonListApiTests` | ✅ Geçti |
| SYG-PERS-051 | Kapsam dışı bir kişinin kimliğiyle yapılan istek ile var olmayan kimlikle yapılan istek… | Test | `EmergencyContactsApiTests`, `EmploymentHistoryApiTests`, `EmploymentOrderApiTests`, `PersonCardApiTests` | ✅ Geçti |
| SYG-PERS-052 | Alan görünürlüğü tek politikadadır: tam TCKN `view_national_id`; adres, kan grubu ve… | Test | `EmergencyContactsApiTests`, `MarriageApiTests`, `PersonCardApiTests`, `PersonExportApiTests` +2 | ✅ Geçti — #355 metniyle |
| SYG-PERS-053 | Tam TCKN'yi göremeyen kullanıcı, kişinin kendisi dahil, TCKN'yi maskeli görür: ilk 3 ve… | Test | `PersonCardApiTests`, `PersonCardPage.test.tsx`, `PersonExportApiTests`, `PersonFieldVisibilityTests` | ✅ Geçti |
| SYG-PERS-054 | Korumalı alanlar kişi tablosunda tutulmaz: adres ve kan grubu `person_sensitive`'de… | Test | `MarriageApiTests`, `ProtectedPersonnelDataTests` | ✅ Geçti |
| SYG-PERS-055 | T1 izinleri: `personnel.person.view`, `.view_national_id`, `.view_sensitive`… | Test | `AccessControlApiTests`, `PersonnelSyncRunsApiTests` | ✅ Geçti — #374 metniyle (`system.encryption.update`) |
| SYG-PERS-056 | T1'de "Yöneticisi" süzgeci arayüzde ve API'de yoktur. Süzgeç T2 Organizasyon Yönetimi… | Test | `ManagerFilterAbsenceTests`, `PersonListPage.test.tsx` | ✅ Geçti |
| SYG-PERS-057 | Her kart açılışı (kendi kartı ve "Profilim" dahil, AN-10) bir `View` erişim kaydı… | Test | `PersonCardApiTests` | ✅ Geçti |
| SYG-PERS-058 | Liste görüntülemesinin erişim kaydında süzgeç ve toplam sayının yanında ekranda… | Test | `PersonListApiTests` | ✅ Geçti |
| SYG-PERS-059 | Korumalı bir alana bakan süzgecin (kan grubu, adres, TCKN, evlilik, acil durum) değeri… | Test | `PersonExportApiTests`, `PersonListFilterApiTests` | ✅ Geçti |
| SYG-PERS-060 | Özel nitelikli değerler veritabanında AES-256-GCM ile, depo katmanında şifrelenir.… | Test | `PersonalDataProtectorTests`, `PersonnelSyncStoreTests` | ✅ Geçti |
| SYG-PERS-061 | Veri anahtarı (`PersonalDataProtection:Keys`) tanımlı değilse veya biçimi geçersizse… | Test | `PersonalDataKeyStartupTests`, `PersonalDataProtectorTests` | ✅ Geçti |
| SYG-PERS-062 | Sistem Yöneticisi (`system.encryption.update`, `KR-138`) bir yeniden şifreleme işi… | Test | `ParametersPage.test.tsx`, `PersonalDataEncryptionApiTests`, `PersonalDataProtectorTests`, `PersonnelWriteBoundaryTests` +1 | ✅ Geçti — #374 metniyle |
| SYG-PERS-063 | Kan grubu süzgeci uygulama belleğinde çalışır: kapsam ve diğer süzgeçler veritabanında… | Test | `PersonListFilterApiTests` | ✅ Geçti |
| SYG-PERS-064 | Erişim kayıtları değiştirilemez ve silinemez: uygulamanın çalışma rolünün (`hrms_app`)… | Test | `ApplicationRoleTests` | ✅ Geçti |
| SYG-PERS-065 | Kan grubunu görme yetkisi veren role (`personnel.person.view_sensitive`) bir kullanıcı… | İnceleme | Kabul oturumunda rol üyeleri ↔ taahhüt kayıtları (§4.4) | ✅ Geçti — kabul oturumunda 5 / 5, eksik 0 (§4.4; 08.12.2026) |
| SYG-PERS-066 | Denetim izine yazılanlar: HRMS'te girilen alanların (görev, evlilik bilgisi, acil durum… | Test | `EmergencyContactsApiTests`, `EmploymentDutiesApiTests`, `MarriageApiTests`, `PersonnelSyncStoreTests` | ✅ Geçti |
| SYG-PERS-067 | T1'in eklediği her varlıkta kimlik ve yabancı anahtar dışındaki her skaler alan… | Test | `DataClassificationTests` | ✅ Geçti |
| SYG-PERS-068 | Personel verisinin saklama süresi (yıl) bir Sistem Yönetimi parametresidir; koda… | Test | `ParameterCatalogScopeTests`, `ParameterCatalogTests`, `SystemParametersApiTests` | ✅ Geçti |
| SYG-PERS-069 | "Denetim kayıtları" ekranı yalnızca `audit.log.view` izniyle açılır ve dört kayıt… | Test | `AuditEntriesApiTests`, `AuditLogPage.test.tsx` | ✅ Geçti |
| SYG-PERS-070 | "Veri kalitesi" raporu, aktif istihdamlarda şu uyarıları listeler: TCKN yok, doğum… | Test | `DataQualityApiTests`, `DataQualityPage.test.tsx`, `PersonnelSynchronizerTests` | ✅ Geçti |
| SYG-PERS-071 | Raporda "Üye olamayacak kişiler" ayrı bir başlıktır: aktif istihdamı olan, hesabı… | Test | `DataQualityApiTests`, `DataQualityPage.test.tsx` | ✅ Geçti |
| SYG-PERS-072 | Referans veri ekranı ünvan, görev ve kan grubu tanımlarını listeler… | Test | `ReferenceDataPage.test.tsx`, `ReferenceDefinitionTests`, `ReferenceDefinitionsApiTests` | ✅ Geçti — #348 ve #352 metniyle (yakınlık türü; yeniden aktif etme) |
| SYG-PERS-073 | Personel listesi, kişi kartı, Profilim ve "İK'ya bildir" ekranları 360 piksel… | Test | `PersonListPage.test.tsx` | ✅ Geçti — gerçek tarayıcıda 360 × 740 dokunmatik ekranda uçtan uca senaryo 15 (§4.3) |
| SYG-PERS-074 | Personel işlemleri `/api/v1/personnel/`, referans veri `/api/v1/reference/`, denetim… | Test | `ModuleRouteTests` | ✅ Geçti |
| SYG-PERS-075 | T1 parametreleri Sistem Yönetimi parametre ekranında türü ve aralığıyla görünür ve… | Test | `ParameterCatalogTests`, `ParametersPage.test.tsx`, `SystemParametersApiTests` | ✅ Geçti |
| SYG-PERS-076 | Personel listesinin bir sayfası (24 kart, fotoğraflar dahil) 20 eş zamanlı kullanıcı… | Analiz | Performans ölçüm raporu (UAT, `v0.2.0-89-g6dbe9d5` ve `v0.3.0-rc.1`) | ✅ Karşılandı: `v0.3.0-rc.1` ile p95 0,133 sn (2.354 ölçüm, hatasız; 18.11.2026). 10.11.2026: 0,178 sn (§4.1) |
| SYG-PERS-077 | Kişi kartı (fotoğraf dahil) aynı yükte 95. yüzdelikte 2 saniyenin altında açılır. | Analiz | Performans ölçüm raporu (UAT, `v0.2.0-89-g6dbe9d5` ve `v0.3.0-rc.1`) | ✅ Karşılandı: `v0.3.0-rc.1` ile p95 0,049 sn (2.383 ölçüm, hatasız; 18.11.2026). 10.11.2026: 0,045 sn (§4.1) |
| SYG-PERS-078 | Fotoğrafı değişmeyen bir senkronizasyon çalışması 2 dakikanın altında biter; kişi ve… | Analiz | Performans ölçüm raporu (UAT, `v0.2.0-89-g6dbe9d5`) | ✅ Karşılandı (ölçüm, 10.11.2026 iş günü): p95 1,16 sn (40 çalışma); fotoğraf özeti sorgusu LOGO'da 0,36 sn; kabul adayıyla aynı üretim kodunda p95 1,59 sn (46 çalışma, §4.1) |
| SYG-PERS-079 | Kan grubu süzgeciyle listelenen sayfa da aynı yükte 95. yüzdelikte 2 saniyenin altında… | Analiz | Performans ölçüm raporu (UAT, `v0.2.0-89-g6dbe9d5` ve `v0.3.0-rc.1`) | ✅ Karşılandı: `v0.3.0-rc.1` ile p95 0,194 sn, en kötü durum verisiyle (2.345 ölçüm, hatasız; 18.11.2026). 10.11.2026: 0,249 sn (§4.1) |
| SYG-PERS-080 | Birden fazla aktif sicili olan kişide `personnel.person.update` izni olan kullanıcı… | Test | `EmploymentOrderApiTests`, `EmploymentRankingTests`, `PersonCardApiTests`, `PersonCardPage.test.tsx` +1 | ✅ Geçti — #424 ile eklendi |

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-11-15 | 1.0 | İlk sürüm: T1 doğrulama raporu ve G2 kapı kaydı, `main` @ `18b7611` (#397) | Bilgi İşlem |
| 2026-11-15 | 1.1 | §6 madde 3 kapandı: SYG-PERS-011 ve SYG-KMLK-012 metni (#415) | Bilgi İşlem |
| 2026-11-15 | 1.2 | §6 madde 5 kapandı (#413); madde 8: SYG-PERS-031 ve SYG-PERS-028'in kanıtı (#420) | Bilgi İşlem |
| 2026-11-18 | 2.0 | Kabul adayı için güncellendi (#399; TEC.9 YAKLAŞIM §2.2 madde 4): kapsam `main` @ `104948f` ve `SYG-PERS` 0.35 (80 madde). SYG-080 eklendi; 011, 017, 018, 020, 021, 022 değişiklik talepleriyle (#415, #424, #425, #432), 028 ve 031 genişletilmiş testle; §1.1 G2'den sonra gelen talepler ve düzeltmeler; §1.2 UAT ve aday; §3 sayılar; §4.1 KPÖ yeniden ölçüm planı ve KPÖ-PERS-3; §4.2 üç yeni hata; §5.2 G2 yeniden kaydı (koşullu); §6 madde 4 ve 8 kapandı, 9 ve 10 eklendi. **1.0–1.2 `18b7611`'i ve `SYG-PERS` 0.29'un 79 maddesini kapsıyordu** (CI 43700811853); o sürümün kararı §5.1'de ve git geçmişinde korunur | Bilgi İşlem |
| 2026-11-18 | 2.1 | Kabul adayı kayıtları (#399, A9): §1.2 etiketin commit'i `42d62bf` ve CI kanıt özeti; §4.1 KPÖ-PERS-1, 2, 5 `v0.3.0-rc.1` ile yinelendi (p95 0,133 / 0,049 / 0,194 sn); §5.2 koşulun sonucu; §6 madde 9 ve 10 kapandı (#443); §7 SYG-076, 077, 079 | Bilgi İşlem |
| 2026-12-08 | 2.2 | §4.4 ve §7: SYG-PERS-065 incelemesi kabul oturumunda yapıldı, sonuç uygun (5 / 5); §6 madde 1 kapandı (#481) | Bilgi İşlem |
