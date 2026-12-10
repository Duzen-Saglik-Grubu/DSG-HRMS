# Proje Durum Raporu — 4

**Belge kimliği:** MAN.2-DR-2026-12-09
**Süreç:** MAN.2 — Proje Değerlendirme ve Kontrol
**Dönem:** 13.11.2026 – 09.12.2026
**Hazırlayan:** Bilgi İşlem · **Sunulan:** Üst Yönetim · **İletim:** Doğuş Uçanok iletir; iletim tarihi ve cevap §7'ye işlenir. Durum raporu 2 (13.10) ve 3 (12.11) Üst Yönetim'e iletilmemişti; bu raporla birlikte 09.12.2026'da iletildi (§6, T1 modül sonu denetimi A-01, #487). Cevap için teyit talebi formu: `kayitlar/2026-12-09-ust-yonetim-teyit-talebi.md`.
**Sıklık:** Her modül kapanışında ve en geç ayda bir (`KR-101`). Bu rapor T1'in kapanışında (G4), aylık sınırdan (12.12) önce yazıldı. Önceki: `2026-11-12-durum-raporu.md`.

---

## 1. Özet

- **T1 Personel Yönetimi kabul edildi ve kapandı.**
  - İK 08.12.2026'da koşulsuz kabul verdi (`KR-153`): 13/13 senaryo, 16/16 teyit maddesi, kabulde hata kaydı yok.
  - Kabul edilen sürüm `v0.3.0` olarak etiketlendi.
  - Modül sonu süreç ve konfigürasyon denetimi yapıldı; T1 09.12.2026'da kapandı (G4).
- **T1, T3'ün iki buçuk katı sürdü.** Gereksinim onayından kabule 50 gün geçti (T3: 20). Geliştirme ve doğrulama 27 gün sürdü. Kabul adayı 18.11'de hazırdı. Oturum İK takvimi nedeniyle iki kez ertelendi ve 20 gün bekledi (§3, R-15).
- **Üst Yönetim'e iletilmesi gereken raporlar iletilmedi.** Durum raporu 2 ve 3'teki karar konularını Bilgi İşlem kendisi karara bağladı (`KR-139`). RACI'ye göre bunlardan dördü Üst Yönetim'in, biri İK'nın yetkisinde. Bu rapor Üst Yönetim'den teyit istiyor (§6). İK, T2'nin sıradaki modül olmasını 09.12.2026'da teyit etti (`KR-154`).
- **Süreç denetimi:**
  - 15 sürecin hepsi Seviye 1'de; 13'ü ilerledi.
  - Dört süreç Seviye 2 eşiğine geldi; bağımsız teyit olmadan beyan edilmedi.
  - 12.11'in 10 düzeltici işi kapandı; 11 yeni iş açıldı (#486–#496).
- **UAT sunucusu iki haftadır güvenlik güncellemesi için yeniden başlatma bekliyor** (#490). Onayla, mesai dışında yapılacak.

## 2. Aşama ve modül durumu

| Aşama | Durum | Sürüm | Not |
|---|---|---|---|
| A0 — Hazırlık ve planlama | ✅ Tamamlandı (milestone 14.11.2026'da kapandı) | — | |
| A1 — Teknik iskelet | ✅ Tamamlandı (12.09.2026) | `v0.1.0` | |
| A2 — Temel modüller | 🔄 Sürüyor (2 / 5 modül) | `v0.3.0` | Aşağıda |
| A3 — Yatay altyapı | ⏳ Başlamadı | — | 4 gereksinim kaydı bekliyor (#3, #42, #189, #454); A2 kapsamında #428 bekliyor |
| A4+ — İş modülleri | ⏳ Başlamadı | — | |
| AS — Geçiş | ⏳ Başlamadı | `v1.0.0` | Üretim altyapısı proje sonunda (`KR-139` (1); §6'da teyit isteniyor) |

**A2 modülleri:**

| Modül | Durum | Kapılar |
|---|---|---|
| T3 Kimlik Yönetimi | ✅ Kabul edildi ve kapandı — `v0.2.0` | G1 23.09 · G2 04.10 · G3 13.10 · G4 13.10 |
| T1 Personel Yönetimi | ✅ **Kabul edildi ve kapandı — `v0.3.0`** (`42d62bf`) | G1 19.10 · G2 15.11 · G3 08.12 · G4 09.12 |
| T2 Organizasyon Yönetimi | Sıradaki modül (`KR-139` (7); İK teyidi 09.12.2026, `KR-154`); İK gereksinim toplantısı bekliyor (`KR-068`) | — |
| T4 Rol ve Yetki, T5 Kullanıcı | Bekliyor | — |

## 3. Ölçütler (plan §8.1)

| Ölçüt | Değer | Yorum |
|---|---|---|
| Modül çevrim süresi | T1: **50 gün** (G1 19.10 → G2 15.11: 27 gün → G3 08.12: 23 gün) | T3: 20 gün. Adaydan (18.11) kabule 20 gün geçti; ertelemeler `KR-151`, `KR-152`. Kaba tahmin için R-15'e bakınız |
| Açık / kapalı risk | 32 kayıt: **9 açık**, 13 izleniyor, 4 kabul edildi, 6 kapalı. Puanı 6 ve üzeri: **10** | §5 |
| Test kapsamı (`v0.3.0`) | Arka uç satır **%91,2** (eşik %75), ön yüz satır **%84,2** | 1.331 arka uç + 386 ön yüz testi ve 22 uçtan uca senaryo, tamamı geçti (CI kanıt özeti 18.11) |
| Kabul testinde çıkan bulgu | **0** (oturumda). Bilgi İşlem provasında 4 bulgu; hepsi oturumdan önce kapandı | T1 kabul raporu §3.3 |
| Değişiklik talebi | Bu dönemde **4** (#415, #424, #425, #432); T1 toplamı 13 | Dördünde İK onayı birleştirmeden önce kayıtlı; CI denetliyor (#387) |
| İzlenebilirlik kapsaması | T1: **45 / 45**, %100 | Matris §6 |

**Kalite güvence ölçütleri (MAN.8; T1 modül sonu denetimi Ek B §3.5):**

| # | Ölçüt | Değer | Hedef |
|---|---|---|---|
| K1 | 12.11 bulgularının işe dönüşmesi | 12/12 | %100 ✅ |
| K2 | 12.11 denetim işlerinin kapanma süresi | Medyan 1,70 gün, en uzun 19,01 gün (#386; TLS adımı planlı tarihi bekledi); 10/10 kapalı | Medyan ≤ 7 gün ✅ |
| K3 | `main` CI ilk denemede başarı | %89,6 (43/48). 07.12'de bir commit hiç doğrulanmadı (`startup_failure`, #478–#480) | ≥ %90 ⚠️ |
| K4 | PR'ın ilk CI çalıştırmasında geçme oranı | %83,3 (40/48) | — |
| K5 | Kırmızıyla birleştirme / birleştirmeden önce onay | 0 / 48 PR'ın 48'i | 0 / %100 ✅ |
| K6 | Kaçan hata | **2** (#419, #422) ve bir gereksinim–test farkı (#420); #469 `main`'de CI'da bulundu | 0 ⚠️ (#491) |

**Ek göstergeler:**
- Toplam 238 birleştirilmiş PR; bu dönemde 50.
- Toplam 52 hata kaydı; bu dönemde 19, hepsi kapalı.
- 153 kayıtlı karar (`KR-001`…`KR-153`); bu dönemde 15.

## 4. Rol ve kaynak yeterliliği

- **Geliştirme ve belgelendirme** Bilgi İşlem Birim Sorumlusu ile yapay zekâ destekli geliştirme aracı (Claude) tarafından yürütülüyor. Geliştirme hızı yeterli: T1'in geliştirme ve doğrulaması 27 günde bitti.
- **Darboğaz İK'nın zamanı.** Kabul oturumu iki kez ertelendi; aday 20 gün bekledi. Plan varsayımı PV1 ("İK UAT için zaman ayırabilecek") T1'de tutmadı. T2'de kabul tarihi aday etiketlenmeden önce İK ile kesinleştirilecek (R-15 önlem 6).
- **R-05 (tek kişiye bağımlılık) sürüyor.** Bütün onaylar, UAT işletimi ve yönetim kararları tek kişide. Bu dönemde bir sonucu görüldü: Üst Yönetim'e gitmesi gereken kararlar aynı kişide kaldı (§6).
- **Altyapı:**
  - UAT (2 çekirdek) T1 yükünü taşıyor; disk %18.
  - TLS sertifikası 01.03.2027'ye kadar geçerli.
  - Sunucu yeniden başlatma bekliyor (#490).
- **Bağımsız inceleme:** PR'ları kodu yazan taraftan farklı bir kişi onaylıyor (48/48). İnceleme notları kalıp metne döndü (#494).

## 5. Riskler (puanı 6 ve üzeri)

Risk defteri bu raporla gözden geçirildi (sürüm 1.25). Dönemde deftere girmemiş olaylar işlendi. **R-28** (otomatik kontrollerin sessizce etkisiz kalması) 4'ten 6'ya yükseldi.

| Risk | Puan | Durum | Not |
|---|---|---|---|
| R-18 TLS sertifikasının elle yenilenmesi | 9 | Açık | 01.12'de yenilendi, bitiş 01.03.2027; sunucuda yenileme kancası eksik (#490) |
| **R-15 Kapsam büyüklüğü** | 6 | Açık | **T1 çevrimi 50 gün.** Kaba tahmin: kalan 33 modül sırayla yapılırsa yaklaşık 3 yıl (§6) |
| **R-28 Otomatik kontrollerin etkisiz kalması** | 6 | Açık — **yükseldi** | `main` 38 saat doğrulanmadı (07–08.12); yanlış alarm (#483, #484); #492 |
| R-25 UAT'de gerçek kişisel veri | 6 | Kabul edildi | İzin listesi iki kez ayrıştı (#423, #477); yeniden başlatma bekliyor (#490) |
| R-30 Kayıt dışı gizli bilgi kopyaları | 6 | Açık | Dağıtım betiği kopyayı durduruyor; 5 kurulumda temiz |
| R-01 Veri göçü | 6 | Açık | Göç aşamasında (AS) |
| R-03 KVKK yükümlülüğü | 6 | Açık | Kabulde gizlilik taahhüdü 5/5 (`KR-153`) |
| R-04 Kapsam kayması | 6 | Açık | 4 değişiklik talebi; İK onayı CI'da denetleniyor |
| R-05 Tek kişiye bağımlılık | 6 | İzleniyor | §4 |
| R-06 Mevzuat değişikliği | 6 | Açık | İzin modülünde ele alınacak |

**Puanı 6'nın altında, Üst Yönetim'in bilgisine:** R-09 (PostgreSQL 14) 13.11'de 6'dan 3'e düşürüldü ve Bilgi İşlem tarafından kabul edildi (`KR-139` (2)). Puanı düşüren değerlendirme ile kabulü aynı kişi yaptı (§6 madde 2).

## 6. Üst Yönetim'in bilgisine ve kararına sunulanlar

Aşağıdaki konuların ilk dördü durum raporu 3'te Üst Yönetim'e sunulmak üzere yazılmıştı. Rapor iletilmedi; konular 13.11.2026'da Bilgi İşlem tarafından karara bağlandı (`KR-139`). RACI §3.2'ye göre bu kararların onaylayanı (A) Üst Yönetim'dir. Bu yüzden **teyit** isteniyor; teyit edilmeyen karar yeniden değerlendirilir.

| # | Konu | Bilgi İşlem'in kararı (`KR-139`) | İstenen |
|---|---|---|---|
| 1 | **Üretim altyapısı** | (1) Proje bittiğinde kurumun hazır sunucularına kurulur; hedef tarih verilmez | Teyit veya hedef tarih |
| 2 | **R-09: mevcut sistemin desteksiz PostgreSQL 14'te çalışması** (12.11.2026'dan beri) | (2) Eski sunucu yeni sistemde kullanılmıyor; puan 6 → 3 ve Bilgi İşlem kabulü | Yeniden puanlama ve kabulün teyidi. Puan 6 olsaydı kabul Üst Yönetim'in yetkisindeydi |
| 3 | **İmzaların proje sonuna ertelenmesi** (`KR-107`) | (3) Teyit edildi. Kararı kanıtı üreten birim verdi; T3 ve T1 kabul formları imzasız | Teyit veya imza takvimi |
| 4 | **Bütçe** | (4) Oluşturulmaz; iç kaynak | Teyit |
| 5 | **Proje süresi** (R-15) | — | Bilgi: iki modülde ortalama 35 gün. Kalan 33 modül için kaba tahmin, sırayla yapılırsa yaklaşık 3 yıl. Kapsamın veya önceliğin gözden geçirilmesi gerekip gerekmediği |
| 6 | **Seviye 2 beyanı için bağımsız teyit** | — | Öz değerlendirmeyi bir Kalite Uzmanı'nın veya Üst Yönetim'in teyit etmesi (T1 modül sonu denetimi §3.1) |

**İK'nın teyidine sunulan:** `KR-139` (7) — sıradaki modül T2 Organizasyon Yönetimi. RACI'de modül önceliğinin onaylayanı İK'dır. **İK 09.12.2026'da teyit etti** (`KR-154`).

Üst Yönetim'in cevabı için teyit talebi formu hazırlandı (`kayitlar/2026-12-09-ust-yonetim-teyit-talebi.md`). Yukarıdaki 1–6 numaralı konular formda işaretlenir.

## 7. Sonraki dönem (en geç 09.01.2027)

1. **Üst Yönetim teyidi** (§6, #487). İK teyidi alındı (`KR-154`); T2'nin gereksinim toplantısı planlanabilir.
2. **UAT yeniden başlatması** (#490): onayla, mesai dışında, İK'ya duyurularak.
3. **T2 başlamadan önce kapanacak düzeltici işler:**
   - entegrasyon raporu (#488);
   - sınıf taraması (#491);
   - karar ve geçmiş tutarlılığı (#495);
   - kabul kanıtı (#486; ıslak imzadan önce).
4. **Bu raporun beşincisi:** T2 geliştirme sonunda veya en geç 09.01.2027'de.

**İletim kaydı:** 09.12.2026 — Doğuş Uçanok (Bilgi İşlem Birim Sorumlusu) Üst Yönetim'e gönderdi; durum raporu 2 ve 3 ile birlikte.
**Cevap kaydı:** 10.12.2026 — Elvan Laleli Şahin (Yönetim Kurulu Üyesi) e-postayla cevap verdi; teyit formu doldurularak `kayitlar/2026-12-09-ust-yonetim-teyit-talebi.md` ve `kayitlar/2026-12-10-ust-yonetim-teyit-formu.docx` olarak kayda alındı (`KR-156`). §6'daki dört karar teyit edildi; proje mevcut kapsam ve sırayla sürer; Seviye 2 beyanı için bağımsız teyit şimdilik istenmedi.

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-12-09 | 1.0 | Dördüncü durum raporu; T1 kapanışı (#485) | Bilgi İşlem |
| 2026-12-09 | 1.1 | İK'nın `KR-139` (7) teyidi (`KR-154`); §6 Üst Yönetim teyit talebi formuna bağlandı (#487) | Bilgi İşlem |
| 2026-12-11 | 1.2 | İletim kaydı: 09.12.2026, rapor 2 ve 3 ile birlikte; cevap kaydı: 10.12.2026 (`KR-156`, #487) | Bilgi İşlem |
