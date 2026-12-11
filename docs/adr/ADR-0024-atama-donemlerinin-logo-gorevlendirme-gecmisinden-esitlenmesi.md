# ADR-0024 — Atama Dönemlerinin LOGO Görevlendirme Geçmişinden Eşitlenmesi

**Durum:** **Kabul Edildi**
**Tarih:** 2026-11-16 ve 2026-11-17 (karar) · 2026-12-11 (ADR olarak kayda geçti, #495)
**Karar defteri karşılığı:** `KR-147`, `KR-148`; sınıflandırma `KR-157`
**İlgili süreç:** TEC.5 (Tasarım Tanımlama)
**Değiştirdiği:** ADR-0021 §2'nin atama dönemlerine ilişkin iki kuralı (1.0–1.7 hâli): "LOGO yalnızca bugünkü değeri verir; senkronizasyon değişikliği gördüğü günle kaydı kapatıp yenisini açar; önceki dönemler için geçmiş yoktur ve uydurulmaz" ve tarih aralığı tablosunun "Atamada silme" satırı ("atama LOGO kaynaklıdır ve silinmez"). ADR-0021'in geri kalanı yürürlüktedir: kaynağa göre tablo ayrımı, görev (`employment_duty`) kuralları, `EXCLUDE` kısıtı, organizasyon tanımları, LOGO okuma kuralları, fotoğraf ve arama.
**İlgili gereksinimler:** PG-PERS-12; SYG-PERS-018, SYG-PERS-020, SYG-PERS-021
**İlgili iş:** #425 ve #432 (değişiklik talepleri), #495 (ADR olarak kayda geçme)

---

## Bağlam

ADR-0021 §2, atamanın (firma, şube, birim, ünvan) tarih aralıklarını LOGO'nun **bugünkü
değerinden** üretiyordu. Senkronizasyon bir değişiklik gördüğünde açık kaydı o günle kapatıp
yenisini açıyordu. Tarihçe T1'in devreye girdiği günden başlıyordu; önceki dönemler için
"kayıt yok" dönüyordu. Atama LOGO kaynaklı olduğu için silinmiyordu.

Bu kural iki değişiklik talebiyle iki adımda tersine döndü:

1. **`KR-147` (16.11.2026, #425).** LOGO ön incelemesi (yalnızca `SELECT` ve sayım),
   görevlendirme geçmişinin `LH_001_ASSIGN` tablosunda tutulduğunu gösterdi. 99 kişinin firma,
   şube veya birimi, 40 kişinin ünvanı değişmişti. Bugünkü değeri geçmişe çekmek bu kişilerde
   yanlış değer gösterirdi. HRMS öncesi dönemler bu tablodan **bir kez** aktarılmaya başlandı.
2. **`KR-148` (17.11.2026, #432).** İK ön denemesinde aktarılan bazı dönemlerin hatalı olduğu
   görüldü; İK bunları LOGO'da geçmişe yönelik düzeltecekti. Bir kez aktarımda düzeltme HRMS'e
   yansımazdı. Aktarım sınırı ortamın ilk senkronizasyon gününe bağlıydı: aynı LOGO verisiyle
   yerelde 2.268, UAT'de 2.274 dönem çıktı. Dönemlerin **tamamı** bu tablodan gelmeye ve her
   senkronizasyonda eşitlenmeye başladı.

İki karar da ADR-0021 §2'ye yerinde işlendi (revizyon 1.8 ve 1.9). `KR-099` (2), kararı
tersine çeviren değişikliğin yeni ADR ile yapılmasını ister. T1 modül sonu denetimi bunun
atlandığını buldu (Ek B B-10). Bu ADR, kararı kendi gerekçesiyle kayda geçirir (`KR-157`).

## Karar

**Atama dönemleri LOGO görevlendirme geçmişinin yansımasıdır. HRMS kart değerinden dönem
üretmez; her senkronizasyon dönemleri LOGO ile eşitler.**

- Firma, şube, birim ve ünvan dönemleri işe giriş tarihinden bugüne **yalnızca**
  `LH_001_ASSIGN` tablosundan gelir. Aktif ve ayrılmış tüm siciller için geçerlidir; devreye
  alma öncesi ve sonrası ayrımı yoktur.
- Her senkronizasyon tabloyu yeniden okur ve HRMS'teki dönemlerle karşılaştırır. Aralığı ve
  firma, şube, birim, ünvanı aynı kalan dönem yerinde kalır. Farklı olan **silinir**, yenisi
  eklenir. Her değişiklik denetim izine düşer. Silme önce, ekleme sonra yazılır; çakışma
  kısıtı aynı dönemin eski ve yeni hâline aynı anda takılmaz.
- LOGO statü ve SGK meslek geçmişini tutmaz. Kartın bugünkü değeri yalnızca güncel döneme
  yazılır; diğer dönemlerde boştur ve tahmin edilmez.
- LOGO'da sicilin satırı gelmezse mevcut dönemlere dokunulmaz.
- Tablodan yalnızca tarih, firma, şube, birim ve ünvan sütunları okunur; ücret sütunları
  okunmaz (`LogoSchema` izin listesi ve `LogoFieldScopeTests`). LOGO'ya yazılmaz (`KR-003`).

Satırların yorumu (üst üste binme, boşluk, firması 0 olan satır, 2020 öncesi ünvan) ve tarih
aralığı tablosunun atama satırları ADR-0021 §2'de durur. O satırlar bu kararın
gerçekleştirme ayrıntısıdır.

## Gerekçe

- **Doğru geçmiş:** LOGO geçmişi tutuyor. Bugünkü değerden üretilen tarihçe, görevlendirmesi
  değişmiş kişide (ön incelemede 99 ve 40 kişi) yanlış değer gösterirdi.
- **Tek kaynak:** Dönemler yalnızca LOGO'dan gelince HRMS ile LOGO arasında iki ayrı gerçek
  oluşmaz. İK düzeltmeyi LOGO'da yapar, HRMS bir sonraki çalışmada alır.
- **Ortamdan bağımsız sonuç:** Aktarım sınırı kalktığı için aynı LOGO verisi her ortamda aynı
  tarihçeyi verir (`KR-148` (b)).
- **İzlenebilirlik:** Silme ve ekleme denetim izine düştüğü için geçmişe yönelik bir düzeltmenin
  ne zaman geldiği görülür.

## Değerlendirilen alternatifler

| Alternatif | Artıları | Eksileri | Neden seçilmedi |
|---|---|---|---|
| Bugünkü değerden ileriye kayıt (ADR-0021 1.0–1.7) | LOGO'dan ek tablo okunmaz | Devreye alma öncesi yok; görevlendirmesi değişmiş kişide geçmiş yanlış olurdu | LOGO geçmişi tutuyor (`KR-147`) |
| İlk dönemi işe giriş tarihine çekmek (#425 etki analizi önerisi) | Basit | Bugünkü değeri geçmişe yayar; 99 + 40 kişide yanlış | Veri yanlış olurdu |
| HRMS öncesini bir kez aktarmak, sonrasını kart değerinden üretmek (`KR-147`) | Senkronizasyon yalnızca değişikliği izler | LOGO'daki geçmişe yönelik düzeltme gelmez; sonuç ortamın kurulum gününe bağlı | `KR-148` (a) ve (b) |
| Sürekli eşitleme (`KR-148`) | Tek kaynak; düzeltme gelir; ortamdan bağımsız | Her çalışmada tablo yeniden okunur; dönem silinebilir | **Seçildi** |

## Sonuçlar

**Olumlu:**
- "Geçen yıl hangi şubedeydi" sorusu işe giriş tarihinden itibaren cevaplanır.
- LOGO'daki geçmişe yönelik düzeltme tarihçeye yansır; sonuç ortamdan bağımsızdır. Yerel
  ölçüm (17.11.2026): 1.559 sicilin tamamında tarihçe işe giriş tarihinden başlıyor, 2.283
  dönem; ikinci senkronizasyon hiçbir şey değiştirmedi.

**Olumsuz / kabul edilen ödünler:**
- Atama dönemi kalıcı olarak silinebilir; eski hâli yalnızca denetim izinde kalır.
- Statü ve SGK meslek geçmişi HRMS'in ilk kaydından başlar.
- 2020 öncesi ünvan LOGO'da yoktur; tarihçe "LOGO'da kayıt yok" yazar.

**Bu kararın getirdiği yükümlülükler:**
- `LH_001_ASSIGN`'ın okunan sütunları izin listesiyle sınırlı kalır; ücret sütunu okunmaz.
- Eşitleme kuralları alan testleriyle (`AssignmentMirrorTests`) ve senkronizasyon
  entegrasyon testleriyle korunur.

## Geri dönüş maliyeti

**Orta.** Bir kez aktarıma dönmek kodda küçük bir değişikliktir. Ancak o andan sonra LOGO'daki
düzeltmeler gelmez ve aktarım sınırı yeniden ortama bağlı olur. Silinmiş dönemler denetim
izinden okunabilir, otomatik geri yüklenmez.

---

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-12-11 | 1.0 | İlk oluşturma: `KR-147` (16.11.2026) ve `KR-148` (17.11.2026) ADR olarak kayda geçti; ADR-0021 §2'deki yerinde revizyonlar (1.8, 1.9) bu ADR'ye bağlandı (`KR-157`, `KR-099` (2), #495) | Bilgi İşlem |
