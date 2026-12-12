# T1 Dönemi Bakım Eğilim Raporu

**Belge kimliği:** TEC.13-RPR-2026-11-14
**Süreç:** TEC.13 — Bakım
**Tarih:** 2026-11-14
**Dönem:** 13.10–14.11.2026 (T1 Personel Yönetimi geliştirmesi)
**Kaynak:** GitHub `[HATA]` kayıtları; T1 geliştirme sonu denetimi Ek C §5.1 (ham veri); bulgu YB-07; #393

---

## 1. Amaç

TEC.13'ün "arıza ve ömür verisi" çıktısı (e) T3'te de T1'de de yazılmadı (`raporlar/` boştu; T3 denetimi YB-10, T1 denetimi YB-07). Bu rapor T1 dönemindeki hata kayıtlarını sınıflandırır, kapanma sürelerini ve yinelenen kök nedenleri gösterir. Her yinelenen sınıf için kalıcı önlemin nerede olduğu yazılır.

Rapor her modül sonunda yazılır (TEC.13 YAKLAŞIM §2, #393).

## 2. Sayım

Dönemde **18** `[HATA]` kaydı açıldı, **18**'i kapandı.

| Sınıf | Kayıt | Sayı | Kapanma (en kısa – en uzun; ortanca) |
|---|---|---:|---|
| `main` kırmızı veya doğrulanmadı (CI) | #223, #242, #248, #255, #286, #290, #305 | 7 (5 olay; #248 #242'nin, #290 #286'nın devamı) | 31 dk – 13,8 sa; **3,8 sa** |
| Dal Koruma Denetimi yanlış alarmı | #253 | 1 | 10,6 sa |
| Güvenlik açığı (`main` kırmızısından önce) | #250, #288 | 2 | 17 dk – 13,5 sa |
| Ürün hatası | #306, #315, #338, #357, #373 | 5 | 34 dk – 2,8 sa; **1,9 sa** |
| Test altyapısı ve kararsız test | #295, #319, #404 | 3 | 42 dk – 6,8 sa; **5,5 sa** |

- **Ürün hataları:** Beşinin dördü CI'dan geçti ve sonra inceleme veya denemede bulundu (doğrulama kaçağı: #306, #315, #338, #357). #373 #322'den beri `main`'deydi; #371'in yeni uçtan uca senaryosu onu #371 birleşmeden önce yakaladı.
- **`main` CI:** 90 çalışmanın 84'ü başarılı; 6 başarısızlığın 6'sı da kayda girdi (Ek C §5.1).

## 3. Haftalık dağılım

| Hafta | Kayıt | Ağırlık |
|---|---:|---|
| 13–19.10 | 1 | Yeni yayımlanan açık (#223) |
| 20–26.10 | 9 | CI ve güvenlik: dört `main` kaydı, iki açık, bir yanlış alarm, bir kararsız test |
| 27.10–02.11 | 3 | İlk İK incelemeleri (#306, #315) |
| 03–09.11 | 4 | İnceleme bulguları ve test altyapısı |
| 10–14.11 | 1 | Kararsız test (#404) |

20.10 haftasındaki tepe ürün hatası değildir: dokuz kaydın hiçbiri ürün davranışıyla ilgili değil. Hepsi CI, bağımlılık açığı ve test kaynaklı.

## 4. Kök neden sınıfları ve kalıcı önlemler

| Kök neden | Kayıt | Yineleme | Kalıcı önlem | Durum |
|---|---|---|---|---|
| Yeni yayımlanan bağımlılık açığı | #223, #255, #286, #305; #250, #288 | 6 | Açığın yayımlanması önlenemez; önlem **algılama hızıdır**. CI kapıları (.NET her düzeyde; npm **14.11'den beri orta ve üstü**, `KR-143`). Dependabot uyarıları açık | ✅ |
| Kararsız test (rastgele değerde kısa alt dize) | #295, #404 | 2 | Mimari testi `ShortSubstringAssertionTests`: 1–3 karakterlik `ShouldNotContain` gerekçe ister (#404) | ✅ |
| Kararsız test (rastgele kodda palindrom) | #242 | 1 | Testte düzeltildi | Tek olay |
| Commit–PR ilişkisinin API'de geç görünmesi | #253 (#252) | 1 | Dal Koruma Denetimi PR'ı 5 kez sorar | ✅ |
| Ürün davranışı doğrulamadan kaçtı | #306, #315, #338, #357 | 4 | "Neden yakalanmadı?" alanı zorunlu (#390); dört kaydın yanıtları ve ters kapsam testleri **#395**'te | ⏳ #395 |
| Test altyapısı (e2e yığını) | #319 | 1 | `down.sh` düzeltildi; birimler `down -v` ile ve CI'da denetleniyor (#391) | ✅ |

## 5. Dependabot

- **T1 dönemi:** 4 uyarı. Üçü (vite) bir günde kapandı.
- **#5 (`minimatch`, orta, yalnızca geliştirme bağımlılığı):** 04.11'den beri açık ve kayıtsızdı (YB-09).
  - **Neden kaçtı:** npm kapısı yalnızca yüksek ve kritik açıkta düşüyordu; .NET kapısı ise her düzeyde düşüyor. Bu asimetri yüzünden #5 hiçbir kapıda görünmedi.
  - **Düzeltme (#393):** Üst kaynak (`typescript-eslint` 8.72.2) hâlâ `minimatch ^10` istiyor. Bu yüzden `@typescript-eslint/typescript-estree` için `minimatch ^11.0.1` override'ı eklendi. Lint, 383 birim testi ve derleme geçti; `npm audit` orta düzeyde 0 açık veriyor. Uyarı, değişiklik `main`'e girince kendiliğinden kapanır.
  - **Kural (`KR-143`):** npm kapısı orta ve üstü açıkta düşer. Düşük önemli uyarı CI'ı düşürmez; bu raporda değerlendirilir.

## 6. Sonuç

- **Ürün hataları:** Hızlı kapandı (ortanca 1,9 sa). Hiçbiri kabul sonrasına kalmadı.
- **CI ve bağımlılık kaynaklı kayıtlar:** Sayıca ağır basıyor (18'in 10'u). Bunların önlemi kapıların kendisi; sayının azalması beklenmez. Beklenen, yayımlanan açığın aynı gün algılanmasıdır.
- **Açık iş:** #395 (doğrulamadan kaçan dört hatanın yanıtları). Bir sonraki rapor T2 sonunda yazılır ve bu tabloyla karşılaştırılır.

## 7. Kabul dönemi (14.11–09.12.2026)

T1'in kabul dönemi (aday hazırlığı, prova, kabul oturumu) için ek bölüm. TEC.13 YAKLAŞIM "her modül sonunda" diyor; ilk sürümün §6'sı ise sonraki raporu "T2 sonunda" diye yazmıştı. Bu yüzden dönem raporsuz kaldı (T1 modül sonu denetimi C-07, #496). Veri: GitHub `[HATA]` kayıtları, açılıştan kapanışa süre.

Dönemde **18** `[HATA]` kaydı açıldı, **18**'i kapandı.

| Sınıf | Kayıt | Sayı | Kapanma (en kısa – en uzun; ortanca) |
|---|---|---:|---|
| Ürün hatası | #419, #422, #469 (`main`'de CI yakaladı) | 3 | 4,2 – 25,3 sa; **11,7 sa** |
| Gereksinim–test farkı | #420 | 1 | 4,2 sa |
| Ortam yapılandırması (UAT izin listesi) | #423 | 1 | 11,7 sa |
| Dağıtım ve geri dönüş betiği | #430, #441, #444, #446 | 4 | 3,8 – 18,4 sa; **14,5 sa** |
| `main` kırmızı veya doğrulanmadı (CI, dış servis) | #434, #443, #455, #478–#480, #483, #484 | 8 (5 olay) | 3 dk – 31,7 sa; olay ortancası **11,4 sa** |
| Bağımlılık açığı | #473 | 1 | 1,0 sa |

- **Ürün hataları:** Ortanca 1,9 sa'ten 11,7 sa'e çıktı. #422 ve #469 gece açıldı ve ertesi iş günü kapandı. Bu dönemde hedef süre tanımlı değildi. 12.12.2026'dan beri yüksek öncelik için 1 iş günü (`KR-160`); üç kayıt da bu hedefi karşılardı.
- **Dağıtım betiği:** Geliştirme döneminde hiç yoktu, kabul döneminde 4 kayıt oldu. Hepsi UAT kurulum ve geri dönüş provalarında bulundu. Kalıcı önlem: betikler her PR'da CI'da yerel kipte sınanıyor (ADR-0011 A41, #493).
- **`main`:** 5 olayın ikisi dış kaynaktı (#455 Ubuntu arşivi; 11.12'deki Docker Hub kesintisi #513 bu dönemin dışında). En uzun olay 31,7 sa sürdü (#478–#480, `main` doğrulanmadı); önlem sağlık taramasının sıklığı (#492).
- **Dependabot:** Dönemde 2 uyarı.
  - #473'ün npm duyurusu kayda 16 sa sonra dönüştü. Önlem: zamanlanmış CI (B7, #500) ve hedef süre (`KR-160`).
  - **#10 (`minimatch`, düşük, geliştirme bağımlılığı, 06.12'den beri açık):** `@typescript-eslint/typescript-estree` için yazılan `minimatch ^11.0.1` override'ı kilitte 11.0.8'de kalmıştı; açık 11.0.6–11.0.9 aralığında. Override `^11.0.10`'a çekildi ve kilit güncellendi (#496). Düşük önemli olduğu için CI'ı düşürmedi (`KR-143`); bu raporda değerlendirildi ve düzeltildi.

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-11-14 | 1.0 | İlk rapor (#393) | Bilgi İşlem |
| 2026-11-15 | 1.1 | §2: #373 cümlesi düzeltildi: hata #322'den beri `main`'deydi, #371'in senaryosu yakaladı ("PR'ın kendi" hatayı #371 getirmiş gibi okunuyordu; #397) | Bilgi İşlem |
| 2026-12-12 | 1.2 | §7: kabul dönemi (14.11–09.12) bölümü; Dependabot #10 değerlendirildi ve düzeltildi (T1 modül sonu denetimi C-07, #496) | Bilgi İşlem |
