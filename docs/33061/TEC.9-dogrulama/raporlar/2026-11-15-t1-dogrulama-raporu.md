# T1 Personel Yönetimi — Doğrulama Raporu

**Belge kimliği:** TEC.9-RPR-2026-11-15-T1
**Süreç:** TEC.9 — Doğrulama (`TEC.9.BP3`, `TEC.9.BP4`)
**Doğrulanan:** T1 Personel Yönetimi, `main` @ `18b7611` (`v0.2.0-103-g18b7611`). UAT'de çalışan `v0.2.0-89-g6dbe9d5` ile **üretim kodu aynıdır**; aradaki 14 commit yalnızca test, CI, betik, belge ve bir geliştirme bağımlılığı değiştirdi (§1.2)
**Ölçüt:** `SYG-PERS` 0.29, 79 sistem gereksinimi (`TEC.3`)
**CI çalışması:** [43700811853](https://github.com/Duzen-Saglik-Grubu/DSG-HRMS/actions/runs/43700811853) — başarılı (15.11.2026); kalıcı özet: [`2026-11-15-v0.2.0-103-g18b7611-ci-kanit-ozeti.md`](../kayitlar/2026-11-15-v0.2.0-103-g18b7611-ci-kanit-ozeti.md). API sözleşme denetimi aynı commit'te başarılı (43700811805)
**Tarih:** 2026-11-15
**Son güncelleme:** 2026-11-15
**Hazırlayan:** Bilgi İşlem

> Doğrulama, ürünün **doğru yapılıp yapılmadığını** gösterir (ADR-0011 §8). Doğru ürünün
> yapılıp yapılmadığını, yani İK kabulünü, TEC.11 geçerlemesi gösterir; bu rapor onun
> yerine geçmez.
>
> **Kabul adayı:** `v0.3.0-rc.1` etiketlendiğinde bu rapor o commit için güncellenir ve G2
> yeniden kaydedilir (TEC.9 YAKLAŞIM §2.2 madde 4; #399). Başlık, gereksinim tablosu ve CI
> kanıt özeti o zaman aynı adayı gösterir.

---

## 1. Özet

| Ölçü | Değer |
|---|---|
| Sistem gereksinimi | 79 |
| Kanıtı olan | **79** (CI'da her PR'da denetleniyor; 065'in kanıtı bu raporun inceleme satırıdır, §4.4) |
| Testle doğrulanan | 74 (yöntem: Test) |
| Ölçümle doğrulanan | 4 (yöntem: Analiz; SYG-076…079, [performans ölçüm raporu](2026-11-10-t1-performans-olcumu.md)) |
| İncelemeyle doğrulanacak | 1 (SYG-065; kabul oturumunda, §4.4) |
| Gösterim | Yok: SYG-PERS'te gösterim yöntemli gereksinim yok |
| Açık nokta | Doğrulamayı engelleyen yok; §6 |
| Backend testi | 1.281 geçti (Domain 226, Application 360, Infrastructure 107, Mimari 139, Entegrasyon 449) |
| Ön yüz testi | 383 geçti |
| Uçtan uca test | 22 senaryo geçti: 15 personel, 7 kimlik |
| Kod kapsamı | Backend genel **%91,3** (eşik %75), Domain **%98,7** (eşik %90), ön yüz satır **%84,2** (eşik %70) |

**Sonuç:** T1'in 79 sistem gereksiniminin **78'i** `18b7611`'de doğrulandı: 74'ü testle, 4'ü
ölçümle. SYG-PERS-065 sistem dışı bir kurum kontrolüdür (gizlilik taahhüdü). Gereksinimin
kendisi doğrulamayı **kabul oturumuna** bağlar; ön sayım yapıldı (§4.4). G2 kapısının
otomatik kapılarının tamamı geçti (§5).

### 1.1 T1 sırasında değişiklik talebiyle değişen gereksinimler

SYG-PERS 22.10.2026'da yazıldıktan sonra dokuz değişiklik talebi geldi (onaylayan rol
kaydı: `TEC.2-paydas-ihtiyac-ve-gereksinimleri/kayitlar/2026-11-14-t1-degisiklik-talebi-onay-kaydi.md`).
Gereksinim tablosu (§7) talebin **son** metnini doğrular.

| Talep | PR | Etkilenen SYG | Doğrulama kanıtı (`18b7611`) |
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

Dört talebin (#284, #321, #333, #355) İK onayı birleştirmeden sonra geriye dönük alındı
(#387). Dokuz talep kabul planına `T-xx` teyit maddesi olarak girer (#398); İK teyidi
geçerleme konusudur, bu raporun değil.

### 1.2 UAT'deki yapı ile doğrulanan commit

| | UAT (`v0.2.0-89-g6dbe9d5`, 09.11.2026) | Doğrulanan (`18b7611`) |
|---|---|---|
| Üretim kodu (`src`, testler hariç) | — | Aynı: `git diff 6dbe9d5 18b7611 -- src` yalnızca test dosyalarını ve `package.json`'daki `overrides` alanını (geliştirme aracı `typescript-eslint`'in `minimatch` sürümü; web paketine girmez) değiştirir |
| Migration | 35 | 35; son migration `20261108164933_SystemEncryptionPermission`, UAT'deki geçmişle aynı (15.11.2026) |
| Değişen başka öğeler | — | Dağıtım ve geri dönüş betikleri (#391, #394), İK rolü betiği (#383), CI denetimleri, belgeler |

Bu yüzden UAT'de 10.11.2026'da yapılan ölçümler (§4.1) `18b7611` için de geçerlidir.

---

## 2. Kapsam ve yöntem

### 2.1 Doğrulama yöntemleri

`TEC.9-dogrulama/YAKLASIM.md` §3'te tanımlıdır.

| Yöntem | Kanıt | Bu çevrimde |
|---|---|---|
| **Test** | Otomatik test (birim, entegrasyon, bileşen, uçtan uca); CI'da her PR'da çalışır | 74 SYG |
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

"✅ Geçti": gereksinimi anan testlerin tamamı yukarıdaki CI çalışmasında (`18b7611`) geçti.
CI çalışmasının kayıtları GitHub'da 90 gün saklanır; kanıt özeti bunun kalıcı kaydıdır
(#136).

---

## 3. Zorunlu test türleri (ADR-0011 §2)

| Tür | Durum | Kanıt |
|---|---|---|
| İş kuralı birim testleri | ✅ | Domain 226, Application 360 (T3 `v0.2.0`: 142, 282) |
| API entegrasyon testleri (ana akış ve doğrulama hataları) | ✅ | 449 entegrasyon testi; gerçek PostgreSQL 17 (Testcontainers) |
| Yetki sızıntısı testi | ✅ | Kapsam dışı ve var olmayan kişi aynı `404`'ü alır (SYG-PERS-051): `PersonCardApiTests`, `PersonListApiTests`, `EmploymentHistoryApiTests`, `EmergencyContactsApiTests`, `EmploymentDutiesApiTests`, `MarriageApiTests`, `CorrectionsApiTests`. Alan görünürlüğü: `PersonFieldVisibilityTests`, `PersonExportFieldsTests`. Her iznin onaylı bir gereksinime dayandığı: `RequirementBackwardScopeTests` (#395). Uçtan uca senaryo 2 ve 13 |
| Maskeleme testi | ✅ | `MaskingDestructuringPolicyTests` (gerçek Serilog hattının JSON çıktısı okunur, ADR-0009 §4); `PersonalDataKeyStartupTests` (anahtar değeri günlüğe yazılmaz, SYG-PERS-061); `DataClassificationTests` (T1'in her alanı sınıflandırılmış, SYG-PERS-067); kişisel veri içermeyen e-postalar: `PersonnelSyncAlertsTests` (SYG-PERS-012), `CorrectionsApiTests` (SYG-PERS-047) |
| Ön yüz bileşen testleri | ✅ | 383 test (T3 `v0.2.0`: 247) |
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

- **`18b7611` için geçerlilik:** Üretim kodu ölçülen sürümle aynıdır (§1.2); ölçüm yinelenmedi. Gerekçe bir etki analizidir, yeni ölçüm değildir.
- **KPÖ-PERS-3 sürekliliği:** UAT'de kurulumdan bu yana (09.11 21:30 – 15.11 09:40 UTC) 533 zamanlanmış çalışmanın hepsi "uyarılarla tamamlandı"; ortalama 1,07 sn, en uzun 4,34 sn (hedef 2 dk). Uyarıların kaynağı LOGO veri kalitesidir.
- **Kabul adayında yeniden ölçüm:** Yük betikleri artık depodadır (`tools/load-test/`, #397). `v0.3.0-rc.1`'in üretim kodu `6dbe9d5`'ten farklıysa KPÖ-PERS-1, 2, 5 aynı yöntemle yinelenir. KPÖ-PERS-3 çalışma kayıtlarından okunur. KPÖ-PERS-4 yalnızca fotoğraf özeti sorgusu değişirse yinelenir.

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

### 4.3 Dar ekran (SYG-PERS-073)

T3'te dar ekran ölçümü elle yapılmıştı (Edge başsız). T1'de ölçüm uçtan uca senaryo 15'te
otomatiktir ve her PR'da çalışır (AN-28). Senaryo, 360 × 740 dokunmatik ekranda personel
listesini, süzgeç panelini, kişi kartını, Profilim'i ve "İK'ya bildir"i ekran durulana
kadar ölçer:
- sayfa yatay kaymaz;
- hiçbir görünür öğe sağ kenarı aşmaz;
- görünür her dokunma hedefi en az 44 × 44 pikseldir.

`18b7611`'de geçti.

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

**Sonuç:** _Kabul oturumunda yazılır (#398)._

| Tarih | Karşılaştırılan aktif üye | Taahhüdü olan | Eksik | Sonuç | Yapan |
|---|---|---|---|---|---|
| | | | | | |

**Üretimde:** Üretim rolleri geçişte yeniden atanır. Karşılaştırma bu yüzden üretime
geçişte de yapılmalıdır (TEC.10 geçiş planına madde; §6 madde 2).

---

## 5. G2 kapı kaydı — "Geliştirme tamam"

**Kapı:** G2 (proje planı §3.1). **Karar veren:** Bilgi İşlem. **Ölçüt:** ADR-0011 §6'daki CI
kalite kapıları.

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

---

## 6. Açık noktalar

| # | Nokta | Etki | İzleme |
|---|---|---|---|
| 1 | SYG-PERS-065'in karşılaştırması kabul oturumunda yapılır | Sonuç §4.4'e ve kabul formuna yazılmadan T1 kabul edilmiş sayılmaz | #398 (kabul planı) |
| 2 | Üretimde rol üyeleri yeniden atanır | 065 karşılaştırması üretim geçişinde yinelenmeli | TEC.10 geçiş planı (T1 kabulünden sonra) |
| 3 | ~~SYG-PERS-011 ve SYG-KMLK-012 şema denetimini "üretimde günde bir kez" diye tanımlıyor. Kod denetimi **her senkronizasyon çalışmasından önce**, yani 15 dakikada bir yapıyor (`PersonnelSyncService`); ADR-0003 de her çalışmadan önce yetki denetimini anlatır | Davranış PG-PERS-08'i ("günlük olarak denetlenir") fazlasıyla karşılar ve testler geçer; yalnızca SYG metni koddan farklı. Metin "en az günde bir kez; uygulamada her çalışmadan önce" olarak netleştirilmeli~~ | **Kapandı (1.1):** iki SYG kodla aynı yazıldı, periyot `PRM-ENT-07`; zamanlanmış ve elle tetiklenen çalışma için test eklendi | #415 |
| 4 | Rapor `18b7611`'i kapsar, kabul adayını değil | `v0.3.0-rc.1` için güncellenir; G2 yeniden kaydedilir | #399 |
| 5 | ~~ADR-0011 §6 kapı listesi bayat~~ | **Kapandı (1.2):** liste güncellendi ve CI'daki belge tutarlılığı denetimine bağlandı | #413 |
| 6 | KPÖ ölçümü TLS'siz ve ağ gecikmesiz yapıldı | Pay ≥ 8 kat; kurum ağındaki tarayıcı birkaç on milisaniye ekler | Performans raporu §3.3 |
| 7 | CI kayıtları 90 gün saklanıyor | Ham test kanıtı kaybolur; kanıt özeti kalıcı kayıttır | #136 |
| 8 | Provadan önceki plan–kod–gereksinim karşılaştırmasında (15.11.2026) iki gereksinimin kabul kriteri testte eksik bulundu: SYG-PERS-031 metni bütün sütunlarda sıralama diyordu, uygulama yalnızca Ad ve Soyad sıralıyor; SYG-PERS-028 testi PG-PERS-38'in 10 yıl eşiğini kurmuyordu | §7'deki iki "Geçti" sonucu dar kanıta dayanıyordu. Düzeltme: SYG-PERS-031 uygulanan davranışa daraltıldı (AN-31, kabul planı T-14); test 12 yıl önce ayrılan kişiyle 10 ve 15 yıl sınırını sınıyor. Kabul adayının G2 kaydında yeniden sayılır | #420 |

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
| SYG-PERS-011 | Şema denetimi T1'in okuduğu beş tabloyu kapsar: `LH_001_FAMILY`, `LH_001_PERIDINF`… | Test | `LogoFieldScopeTests` | ✅ Geçti — her senkronizasyon çalışmasından önce; metin #415 ile kodla aynı (§6 madde 3) |
| SYG-PERS-012 | Şema sapması bulunduğunda veya senkronizasyon başarısız olduğunda, parametrede tanımlı… | Test | `NotificationBell.test.tsx`, `PersonnelSyncAlertsTests`, `PersonnelSyncServiceTests`, `PersonnelSyncStoreTests` | ✅ Geçti — #344 metniyle (e-posta da gider) |
| SYG-PERS-013 | Bir senkronizasyon çalışmasında önce kişi ve istihdam adımı tamamlanır ve kaydedilir… | Test | `PersonnelSyncStoreTests` | ✅ Geçti |
| SYG-PERS-014 | Fotoğraf yalnızca LOGO'daki özeti (HASHBYTES('SHA2_256', CAST(LDATA AS… | Test | `LogoFieldScopeTests`, `LogoReadOnlyAccessTests`, `PersonnelPhotoSynchronizerTests`, `PersonnelSyncStoreTests` +1 | ✅ Geçti |
| SYG-PERS-015 | Aynı TCKN'ye sahip bütün siciller tek kişiye bağlanır; kişi listede bir kez görünür… | Test | `PersonListApiTests` | ✅ Geçti |
| SYG-PERS-016 | TCKN'si boş veya geçersiz LOGO kartı kişi olarak oluşturulmaz; kişi listesinde yoktur… | Test | `DataQualityApiTests` | ✅ Geçti |
| SYG-PERS-017 | Birden fazla istihdamı olan kişinin kartında her istihdam bir sekmedir. Sekme… | Test | `PersonCardPage.test.tsx`, `PersonnelDetailsSynchronizerTests` | ✅ Geçti |
| SYG-PERS-018 | Firma (#284), şube, birim, ünvan kodu, statü ve SGK meslek bilgisi istihdama bağlı ve… | Test | `AssignmentTimelineTests`, `LogoFieldScopeTests`, `LogoReadOnlyAccessTests`, `PersonnelSyncStoreTests` | ✅ Geçti — #284 metniyle (firma tarih aralıklı) |
| SYG-PERS-019 | Aynı istihdamda tarih aralıkları çakışamaz ve en fazla bir açık kayıt bulunur; boş veya… | Test | `ApplicationRoleTests`, `DutyField.test.tsx`, `EmploymentDutiesApiTests` | ✅ Geçti |
| SYG-PERS-020 | Kişi kartının her istihdam sekmesinde firma, şube, birim, ünvan ve görev tarihçesi… | Test | `EmploymentHistoryApiTests`, `EmploymentHistoryDialog.test.tsx`, `PersonCardPage.test.tsx` | ✅ Geçti |
| SYG-PERS-021 | İstihdam bittiğinde (çıkış tarihi senkronize edildiğinde) o istihdamın açık ataması ve… | Test | `AssignmentTimelineTests`, `DutyTimelineTests`, `PersonnelSyncStoreTests`, `PersonnelWriteBoundaryTests` | ✅ Geçti |
| SYG-PERS-022 | Birden fazla sicili olan kişi (`KR-126`, `KR-130`): kişi, en az bir aktif sicili varsa… | Test | `PersonListApiTests`, `PersonListFilterApiTests` | ✅ Geçti — #321 metniyle (esas sicil: en eski işe giriş) |
| SYG-PERS-023 | Personel listesi kart ızgarası olarak açılır. Kartta fotoğraf (SYG-PERS-040), ad soyad… | Test | `PersonListApiTests`, `listState.test.ts` | ✅ Geçti |
| SYG-PERS-024 | Kişi kartında gösterilen her alan için bir süzgeç vardır. Süzgeç türü alana göredir… | Test | `PersonListFilterApiTests`, `PersonListPage.test.tsx` | ✅ Geçti |
| SYG-PERS-025 | Çoklu seçimli bir süzgeçte seçilen değerlerden herhangi birine uyan kayıtlar gelir… | Test | `PersonListFilterApiTests`, `listState.test.ts` | ✅ Geçti |
| SYG-PERS-026 | Süzgeç listesi, sıralama seçenekleri ve dışa aktarma alanları görünürlük politikasından… | Test | `PersonListFilterApiTests`, `PersonListPage.test.tsx` | ✅ Geçti |
| SYG-PERS-027 | Liste varsayılan olarak yalnızca aktif kişileri gösterir. Çalışma durumu süzgecinin… | Test | `PersonListApiTests`, `PersonListPage.test.tsx` | ✅ Geçti |
| SYG-PERS-028 | Ayrılan kişi, son çıkış tarihinden itibaren parametredeki süre (yıl) boyunca listede ve… | Test | `PersonListApiTests` | ✅ Geçti |
| SYG-PERS-029 | Liste sayfalanır; toplam kayıt sayısı görünür. Varsayılan sayfa boyutu parametreden… | Test | `PersonListApiTests`, `listState.test.ts` | ✅ Geçti |
| SYG-PERS-030 | Hızlı arama kutusu tek terimle ad, soyad, sicil ve TCKN'de "içinde geçen" arama yapar.… | Test | `PersonListApiTests`, `SearchTextTests` | ✅ Geçti |
| SYG-PERS-031 | Liste varsayılan olarak ad, sonra soyad sırasıyla Türkçe alfabeye göre (ICU `tr-TR`)… | Test | `PersonListApiTests` | ✅ Geçti |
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
| SYG-PERS-051 | Kapsam dışı bir kişinin kimliğiyle yapılan istek ile var olmayan kimlikle yapılan istek… | Test | `EmergencyContactsApiTests`, `EmploymentHistoryApiTests`, `PersonCardApiTests` | ✅ Geçti |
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
| SYG-PERS-065 | Kan grubunu görme yetkisi veren role (`personnel.person.view_sensitive`) bir kullanıcı… | İnceleme | Kabul oturumunda rol üyeleri ↔ taahhüt kayıtları (§4.4) | ⏳ Kabulde — ön sayım yapıldı (§4.4) |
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
| SYG-PERS-076 | Personel listesinin bir sayfası (24 kart, fotoğraflar dahil) 20 eş zamanlı kullanıcı… | Analiz | Performans ölçüm raporu (UAT, `v0.2.0-89-g6dbe9d5`) | ✅ Karşılandı (ölçüm, 10.11.2026): p95 0,178 sn (2.351 ölçüm, hatasız) |
| SYG-PERS-077 | Kişi kartı (fotoğraf dahil) aynı yükte 95. yüzdelikte 2 saniyenin altında açılır. | Analiz | Performans ölçüm raporu (UAT, `v0.2.0-89-g6dbe9d5`) | ✅ Karşılandı (ölçüm, 10.11.2026): p95 0,045 sn (2.386 ölçüm, hatasız) |
| SYG-PERS-078 | Fotoğrafı değişmeyen bir senkronizasyon çalışması 2 dakikanın altında biter; kişi ve… | Analiz | Performans ölçüm raporu (UAT, `v0.2.0-89-g6dbe9d5`) | ✅ Karşılandı (ölçüm, 10.11.2026 iş günü): p95 1,16 sn (40 çalışma); fotoğraf özeti sorgusu LOGO'da 0,36 sn |
| SYG-PERS-079 | Kan grubu süzgeciyle listelenen sayfa da aynı yükte 95. yüzdelikte 2 saniyenin altında… | Analiz | Performans ölçüm raporu (UAT, `v0.2.0-89-g6dbe9d5`) | ✅ Karşılandı (ölçüm, 10.11.2026): p95 0,249 sn, en kötü durum verisiyle (2.336 ölçüm, hatasız) |

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-11-15 | 1.0 | İlk sürüm: T1 doğrulama raporu ve G2 kapı kaydı, `main` @ `18b7611` (#397) | Bilgi İşlem |
| 2026-11-15 | 1.1 | §6 madde 3 kapandı: SYG-PERS-011 ve SYG-KMLK-012 metni (#415) | Bilgi İşlem |
| 2026-11-15 | 1.2 | §6 madde 5 kapandı (#413); madde 8: SYG-PERS-031 ve SYG-PERS-028'in kanıtı (#420) | Bilgi İşlem |
