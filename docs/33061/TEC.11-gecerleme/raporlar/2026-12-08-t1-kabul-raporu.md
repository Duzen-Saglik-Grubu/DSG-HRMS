# T1 Personel Yönetimi — Kabul Raporu

**Belge kimliği:** TEC.11-RPR-2026-12-08-T1
**Süreç:** TEC.11 — Geçerleme (çıktılar d, f, g, h; YAKLAŞIM §7)
**Modül:** T1 Personel Yönetimi
**Kabul edilen sürüm:** `v0.3.0-rc.1` (`42d62bf`) → `v0.3.0` (`KR-097`)
**Hazırlayan:** Bilgi İşlem · **Tarih:** 2026-12-08

---

## 1. Sonuç

İK, T1 Personel Yönetimi'ni 08.12.2026'daki kabul oturumunda **kabul etti** (G3). Koşul yok;
karşılanmayan "Olmalı" gereksinim yok; "Değiştirilsin" denen teyit maddesi yok. Kabul formu:
`kayitlar/2026-12-08-t1-kabul-formu.md`.

| Ölçüt | Sonuç |
|---|---|
| Kabul senaryoları (PKS-01…PKS-13) | **13 / 13 geçti** |
| Kanıt gösterimi (PKG-01…PKG-12) | **12 / 12 İK inceledi** |
| İnceleme PİN-01 (gizlilik taahhüdü, SYG-PERS-065) | **Uygun:** 5 aktif rol üyesinin 5'inde taahhüt var, eksik 0 |
| İK'ya ayrıca gösterilen durum (PG-PERS-24 ve 34 T2'de) | **1 / 1 uygun** |
| İK'nın teyit ettiği maddeler (Kabul Planı §6.2, T-01…T-16) | **16 / 16 uygun** |
| Kabulde açılan `[HATA]` kaydı | **Yok** |
| Onaylı paydaş gereksinimleri (PG-PERS, 45) | **45 / 45** bir senaryo, kanıt gösterimi veya incelemeyle kabul edildi; 24 ve 34'ün işlevi T2'de senaryo olarak yeniden denenir |

---

## 2. Oturum

| | |
|---|---|
| Tarih ve yer | 08.12.2026 15:00 (`KR-152`) · Düzen Akademi Toplantı Salonu |
| Ortam | UAT, gerçek LOGO verisi (`KR-024`); iletiler izin listesi kipinde (`KR-083`) |
| Kabul kararı | Elvan Laleli Şahin, İnsan Kaynaklarından Sorumlu Yönetim Kurulu Üyesi |
| Katılımcılar | İK kullanıcısı 2, İK dışından personel 2 (Kalite, Yönetim Ofisi), sistem yöneticisi 1 (ad soyad kabul formunda) |
| Sürüm | `v0.3.0-rc.1` (`42d62bf`); UAT'ye 18.11.2026'da bu etiketten kuruldu, canlı geri dönüş provasından sonra yeniden kuruldu (dağıtım kaydı). 07.12.2026'da çalışan imajın commit'i yeniden doğrulandı |
| İzin listesi | İK'nın seçtiği yeni katılımcılar 07.12.2026'da eklendi; çalışan uygulamanın listesi dosyayla aynıydı, `/health/notifications` `Healthy` (#475) |
| CI kanıtı | `TEC.9-dogrulama/kayitlar/2026-11-18-v0.3.0-rc.1-ci-kanit-ozeti.md`: backend 1.331 / 1.331, ön yüz 386 / 386 test, uçtan uca 22 / 22 senaryo; backend satır kapsamı %91,2 |

**Katılımcı seçimi:** T3 kabul raporunun önerisi (§6 madde 4) karşılandı: personel
katılımcılar İK ve Bilgi İşlem dışından, iki farklı birimden seçildi.

---

## 3. Kabule giden yol

### 3.1 Kabul adayı (`KR-097`)

| Aday | Not |
|---|---|
| `v0.3.0-rc.1` (18.11.2026) | İlk ve tek aday. Oturum `KR-139` (5), `KR-151` ve `KR-152` ile iki kez ertelendi; aday değişmedi |

### 3.2 Onaylı gereksinimlerdeki değişiklik talepleri

| Talep | Değişiklik | İK onayı | Kabulde |
|---|---|---|---|
| #424 | İK sicil sırasını kişi bazında değiştirir; ilk sıradaki esas sicil (SYG-PERS-080, `KR-146`) | 16.11.2026 | T-15 uygun |
| #425 | Tarihçe işe girişten başlar; HRMS öncesi dönemler LOGO görevlendirme geçmişinden (`KR-147`) | 16.11.2026 | T-16 uygun |
| #432 | Tarihçe tamamen LOGO görevlendirme geçmişini yansıtır; LOGO'daki geçmişe yönelik düzeltme senkronizasyonla gelir (`KR-148`) | 17.11.2026 | T-16 uygun |

### 3.3 Bilgi İşlem provası (15.11.2026) ve İK ön denemesi (17.11.2026)

Bilgi İşlem 13 senaryoyu UAT'de uyguladı. Doldurulmuş prova listesi:
`kayitlar/2026-11-15-t1-bi-prova-listesi.docx`. Bulgular oturumdan önce kapatıldı:

| Bulgu | Düzeltme |
|---|---|
| PKS-05: UAT #419'dan önceki sürümdeydi | Güncel sürüm kuruldu; senaryo 17.11.2026'da yeniden denendi |
| PKS-07: "İK'ya bildir" e-postası izin listesi güncellendikten sonra gitmiyordu | Kapsayıcı yeniden oluşturulmadan liste uygulanmıyordu (#423); kurulum sonrası denetime bağlandı |
| PKS-01: İK sicil sırasını değiştirmek istedi | Değişiklik talebi #424 |
| PKS-03: İK tarihçenin işe girişten başlamasını istedi | Değişiklik talepleri #425, #432 |

İK ön denemesi 17.11.2026'da UAT'de yapıldı; sorun bildirilmedi. Farklı sonuç veren ve
değişiklik talebi doğuran senaryolar (PKS-01, 03, 05, 07) aynı gün yeniden denendi; sorun yok.

---

## 4. Kalan riskler ve ertelenenler

| Konu | Durum |
|---|---|
| PG-PERS-24 (doğrudan ast) ve PG-PERS-34 (yönetici süzgeci) | İşlev **T2 Organizasyon Yönetimi** ile gelir. T1'de geçiş kuralı kabul edildi; T2 kabulünde senaryo olarak yeniden denenir (TEC.11 YAKLAŞIM §3) |
| SYG-PERS-065 üretimde | Üretim rolleri geçişte yeniden atanır; karşılaştırma üretime geçişte yinelenir (T1 doğrulama raporu §6 madde 2) |
| Kullanım kolaylığı iyileştirme talepleri | İK ilerleyen süreçte iletebileceğini bildirdi (form §5). Gelirse değişiklik talebi olarak açılır |
| Çalışan izin listesinin ortam dosyasından ayrışması | Oturumdan önce bulundu ve giderildi; kalıcı önlem #477 |
| R-25: UAT'de gerçek personel verisi | Üst Yönetim tarafından kabul edildi (`KR-103`) |

### 4.1 Adaydan sonra `main`'e gelen düzeltmeler (`v0.3.0`'da yok)

Kabul adayı `v0.3.0-rc.1` 18.11.2026'da etiketlendi. Oturuma kadar `main`'e uygulama kaynağını
(`src/`) değiştiren üç düzeltme geldi. Üçü de kabul edilen `v0.3.0`'da ve UAT'de **yoktur**.
Bu bölüm ilk sürümde eksikti (T1 modül sonu denetimi Ek C C-02, Ek B B-14; #486).

| Değişiklik | Etkisi `v0.3.0`'da | Sınıf |
|---|---|---|
| #470 (#469): personel listesinde görünüm seçimi kaybolmaz | Arama kutusuna yazdıktan hemen sonra tablo görünümüne geçilirse liste kart görünümüne dönebilir. Veri kaybı yok; görünüm yeniden seçilir | Ürün hatası (bilinen sorun) |
| #474 (#473): `react-router` ve `cross-spawn` güvenlik yükseltmesi | `react-router` duyurusu ön yüz yönlendirmesini ilgilendirir; `cross-spawn` yalnızca derleme aracıdır. UAT yalnızca kurum ağından ve izin listesiyle erişilir | Güvenlik yükseltmesi |
| #457 (#455): imaj derlemesinde paket arşivine yeniden deneme | Yalnızca derleme; çalışan uygulamada davranış farkı yok | Derleme |

**Karar (`KR-158`, Doğuş Uçanok, 11.12.2026):** Yeni kabul adayı gerekmez (TEC.13 YAKLAŞIM
§2.1 adım 5). `v0.3.0` kabulü geçerlidir. Üç değişiklik bir sonraki sürümle UAT'ye kurulur;
üretime henüz kurulum yapılmadı.

**İK'ya bilgi:** 11.12.2026, e-posta (Doğuş Uçanok). Üç değişiklik, `v0.3.0`'da olmadıkları ve
yeni kabul oturumu gerekmediği bildirildi; T-10 başlığı notu (kabul formu kaydı §4.1) iletildi,
ıslak imza sırasında ayrıca gösterilecek.

---

## 5. İzlenebilirlik

İzlenebilirlik matrisinin §7 bölümündeki 45 satırın tamamında "Kabul" sütunu dolduruldu.
T1 kapsama ölçümü (matris §6): kaynaktan kabule **45 / 45 kalem eksiksiz → %100**.

---

## 6. Öneriler ve sonraki adımlar

1. **Sürüm ve baseline:** Kabul edilen commit (`42d62bf`) `v0.3.0` olarak etiketlenir
   (`KR-097`). UAT'de aynı commit çalıştığı için yeniden kurulum gerekmez.
2. **Gereksinim issue'ları:** T1'in `[GEREKSİNİM]` issue'ları kabul kanıtıyla kapatılır
   (sürüm kontrol listesi B3).
3. **Modül sonu işleri (G4):** 33061 süreç denetimi, tam konfigürasyon denetimi, kapanış
   gözden geçirmesi ve alınan dersler, durum raporu ve risk gözden geçirmesi (sürüm kontrol
   listesi §C).
4. **UAT izin listesi:** Kabul katılımcıları listeden çıkarılmaz (`KR-106`, BK-22).
5. **İmzalar:** İmza gereken belgelerin tamamı onaylı kalite belgeleriyle birlikte
   imzalatılır; asıl kanıt imzalı nüsha olur (`KR-107`, BK-24).

---

## 7. 33061 eşlemesi

| TEC.11 çıktısı (YAKLAŞIM §7) | Kanıt |
|---|---|
| d) Sistem geçerlenir | 08.12.2026 kabul oturumu |
| f) Sonuçlar ve anomaliler belirlenir | Kabul formu §2–§5; kabulde `[HATA]` kaydı açılmadı |
| g) Nesnel kanıt | Kabul formu (asıl nüsha BK-32, depo kopyası BK-24), prova listesi, bu rapor, CI kanıt özeti |
| h) İzlenebilirlik | İzlenebilirlik matrisi §7 "Kabul" sütunu, §6 ölçümü |

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-12-08 | 1.0 | İlk sürüm (#481) | Bilgi İşlem |
| 2026-12-11 | 1.1 | §4.1: adaydan sonra `main`'e gelen düzeltmeler (#470, #474, #457) ve yeni aday kararı (`KR-158`) ve İK bilgisi (11.12.2026, e-posta; T1 modül sonu denetimi C-02, B-14, #486) | Bilgi İşlem |
