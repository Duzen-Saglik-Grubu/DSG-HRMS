# T1 Personel Yönetimi — Kabul Formu

<!--
  Kabul oturumunda doldurulan formun (Word) depo kaydıdır (TEC.11 YAKLASIM §6).
  Asıl nüsha depo dışındadır: MAN.6 bilgi kayıt defteri BK-24, BK-32. Kişisel veri
  (TCKN, telefon, e-posta, sağlık bilgisi) bu forma yazılmaz.
-->

**Belge kimliği:** TEC.11-KBL-08.12.2026-T1
**Modül:** T1 Personel Yönetimi
**Kabul planı:** `docs/33061/TEC.11-gecerleme/T1-kabul-plani.md` (formda sürüm 0.10 yazılı; oturum günü geçerli sürüm 0.11, bkz. not)
**Kabul edilen sürüm (etiket):** `v0.3.0-rc.1` (`42d62bf`) · **Ortam:** UAT
**Kabul oturumu tarihi:** 08.12.2026 · **Yer:** Düzen Akademi Toplantı Salonu

> **Plan sürümü:** Boş form 0.10 sürümünde üretildi ve oturumda öyle dolduruldu. Plan 0.11
> (07.12.2026, #475) yalnızca oturum tarihini ve iki giriş ölçütünün işaretini değiştirdi;
> senaryolar, kanıt gösterimleri ve teyit maddeleri 0.10 ile aynıdır.

---

## 1. Katılımcılar

| Rol | Ad soyad | Birim |
|---|---|---|
| Kabul kararı | Elvan Laleli Şahin | İnsan Kaynakları |
| İK kullanıcısı 1 | Ahmet Erdoğan | İnsan Kaynakları |
| İK kullanıcısı 2 | Soner Yıldırım | İnsan Kaynakları |
| Personel 1 | Sema Sungur | Kalite |
| Personel 2 (telefon) | Yudum İki Yakın | Yönetim Ofisi |
| Sistem yöneticisi | Doğuş Uçanok | Bilgi İşlem |

## 2. Senaryo sonuçları

| Senaryo | Sonuç | Not / issue |
|---|---|---|
| PKS-01 — Personel listesi ve görünüm | Geçti | — |
| PKS-02 — Hızlı arama ve süzgeçler | Geçti | — |
| PKS-03 — Kişi kartı | Geçti | — |
| PKS-04 — Görev, evlilik bilgisi, acil durum kişisi | Geçti | — |
| PKS-05 — Referans veri | Geçti | — |
| PKS-06 — Personelin kendi profili | Geçti | — |
| PKS-07 — "İK'ya bildir" | Geçti | — |
| PKS-08 — Telefon | Geçti | — |
| PKS-09 — Dışa aktarma | Geçti | — |
| PKS-10 — Veri kalitesi raporu | Geçti | — |
| PKS-11 — Senkronizasyon | Geçti | — |
| PKS-12 — Denetim kayıtları | Geçti | — |
| PKS-13 — Sistem yönetimi | Geçti | — |

## 3. Kanıt gösterimi

| Gösterim | İK inceledi | Not |
|---|---|---|
| PKG-01 — LOGO erişilemezken ekranlar açılır | Evet | — |
| PKG-02 — LOGO'ya yazma reddi | Evet | — |
| PKG-03 — Şema sapması ve bildirimi | Evet | — |
| PKG-04 — Kapsam dışı kayıt ile olmayan kayıt aynı yanıtı alır | Evet | — |
| PKG-05 — Dışa aktarma ayrı yetki | Evet | — |
| PKG-06 — Din ve sağlık okunmaz; kan grubu şifreli; erişim kaydı değiştirilemez | Evet | — |
| PKG-07 — Performans ölçümü | Evet | — |
| PKG-08 — Fotoğraf yalnızca değişince aktarılır | Evet | — |
| PKG-09 — Korumalı alanlar yanıtta da yok | Evet | — |
| PKG-10 — Yaşın kendiliğinden artması | Evet | — |
| PKG-11 — Doğrudan ast kapsamı T2'de | Evet | — |
| PKG-12 — 10 yıldan önce ayrılan kişinin görünmesi | Evet | — |

### 3.1 İnceleme — PİN-01 (gizlilik taahhüdü, SYG-PERS-065)

| Karşılaştırılan aktif rol üyesi | Taahhüdü olan | Eksik | Sonuç | Eksik için yapılan |
|---|---|---|---|---|
| 5 (İnsan Kaynakları, Sistem Yöneticisi) | 5 | 0 | Uygun | — |

## 4. İK'ya ayrıca gösterilen durumlar

| Durum | Gösterildi | İK'nın görüşü |
|---|---|---|
| PG-PERS-24 (doğrudan ast) ve PG-PERS-34 (yönetici süzgeci) T2 Organizasyon Yönetimi ile gelir; T1'de geçiş kuralı uygulanır | Evet | Uygun |

### 4.1 İK'nın teyit ettiği maddeler (Kabul Planı §6.2)

| Madde | İK'nın kararı |
|---|---|
| T-01 — Çalışma şekli kapsam dışı | Uygun |
| T-02 — Firma tarih aralıklı | Uygun |
| T-03 — Esas sicil: sırası verilmemiş kişide işe giriş tarihi en eski aktif sicil | Uygun |
| T-04 — Düzeltme bildirimi Sistem Yöneticisine de | Uygun |
| T-05 — Senkronizasyon uyarısı e-postayla da | Uygun |
| T-06 — Yakınlık referans veriden | Uygun |
| T-07 — Pasif tanım yeniden aktif edilebilir | Uygun |
| T-08 — Giriş izni olan kendi görevini ve acil durum kişisini girer | Uygun |
| T-09 — Yeniden şifreleme yalnızca Sistem Yöneticisinde | Uygun |
| T-10 — Geçmiş, devreye alma gününden başlar | Uygun |
| T-11 — Performans ölçütlerindeki değişiklik | Uygun |
| T-12 — Dışa aktarma ve veri kalitesi raporunun içeriği | Uygun |
| T-13 — Telefonda kart görünümü | Uygun |
| T-14 — Tablo görünümünde yalnızca Ad ve Soyad sıralaması | Uygun |
| T-15 — İK sicil sırasını kişi bazında değiştirir; ilk sıradaki esas sicil (değişiklik talebi #424) | Uygun |
| T-16 — Tarihçe işe girişten başlar, LOGO görevlendirme geçmişini tamamen yansıtır (değişiklik talepleri #425, #432) | Uygun |

> **T-10 başlığı (09.12.2026, T1 modül sonu denetimi Ek B B-04):** Word formdaki T-10 başlığı
> "Geçmiş, devreye alma gününden başlar" #425'ten önceki anlamı taşıyor. Kabul planındaki T-10
> yorumu 16–17.11.2026'de (plan 0.5, 0.6) güncellendi: tarihçe kişi bazında **işe giriş tarihinden**
> başlar, dönemler LOGO görevlendirme geçmişindendir (T-16). Boş form bu güncellemeden sonra
> yeniden üretilmedi. İK aynı oturumda T-16'yı ayrıca uygun buldu; anlam farkı kabul kararını
> değiştirmez. Formun asıl nüshası değiştirilmez; ıslak imzadan önce İK'ya bu not gösterilir
> (#486).

## 5. Gözlemler (kullanım kolaylığı)

> Modülün kullanıcı arayüzü sade, anlaşılır ve kullanım açısından kolay bir yapıya sahip.
> Personel bilgilerine erişim, arama ve filtreleme işlemleri pratik bir şekilde
> gerçekleştirilebiliyor.
>
> Personel bilgi ve işlem ekranlarının düzenli ve kullanıcı dostu olması, işlemlerin kolay ve
> hızlı bir şekilde tamamlanmasını sağlıyor. Yapılan değerlendirmelerde kullanım açısından
> herhangi bir olumsuzluk gözlemlenmedi.
>
> İK kullanıcısı Soner Yıldırım tarafından, kullanım deneyimi doğrultusunda ilerleyen süreçte
> kullanım kolaylığını artırmaya yönelik ilave iyileştirme taleplerinin iletilebileceği
> belirtildi. Bu taleplerin ihtiyaçlar doğrultusunda ayrıca değerlendirilmesi planlanmaktadır.

## 6. Karar (G3)

**Kabul:** Zorunlu gereksinimlerin tamamı karşılandı; PİN-01 uygun. Word formdaki onay kutusu işaretlenmedi; karar kutunun yanına "Kabul edildi" olarak yazıldı.

- Koşullu kabul koşulu: yok
- Ret gerekçesi: yok
- Karşılanmayan "Olmalı" gereksinim: yok
- "Değiştirilsin" denen teyit maddesi: yok

| Rol | Ad soyad | Unvan | Tarih | İmza |
|---|---|---|---|---|
| Kabul eden (İK) | Elvan Laleli Şahin | İnsan Kaynaklarından Sorumlu Yönetim Kurulu Üyesi | 08.12.2026 | İmza bekleniyor (`KR-107`; BK-24) |
| Hazırlayan (Bilgi İşlem) | Doğuş Uçanok | Bilgi İşlem Birim Sorumlusu | 08.12.2026 | İmza bekleniyor (`KR-107`; BK-24) |

> **İmza:** İmza gereken belgeler proje sonunda onaylı kalite belgeleriyle birlikte
> imzalatılır; **asıl kanıt imzalı nüsha olur** (`KR-107`). O zamana kadar kabulün tarihli
> kanıtı bu kayıt ve oturumda doldurulan Word formudur. Formun kopyası depodadır:
> `2026-12-08-t1-kabul-formu.docx` (bu klasörde). Aslı
> `Masaüstü\HRMS\T1_Kabul_IK_Inceleme\02_T1_Kabul_Formu.docx` (BK-32).

> **Bütünlük:** Word formun SHA-256 özeti (08.12.2026): `0a5cd72733c622649e7c7b41d4bf58f284f02e3388c1e1a2a329c48924282a56`.
> Dosya boyutu 27.197 bayt; son değişiklik zamanı 08.12.2026 22:35:18 (+03:00). Form
> değiştirilirse özet yeniden alınır ve bu kayda yazılır.
>
> **Son değişiklik zamanı (11.12.2026, T1 modül sonu denetimi Ek C C-12, #486):** Oturum 15:00'te
> bitti; dosyanın son değişikliği 22:35'tir ve bu özet o hâlden alındı. Doğuş Uçanok'un teyidi
> (11.12.2026): oturumdan sonra formun **içeriği değişmedi**; İK'nın kararları ve gözlemleri
> oturumdaki gibidir. Bundan sonra özet oturum biter bitmez alınır (TEC.11 YAKLAŞIM §2 adım 5).
>
> **Depo kopyası (08.12.2026):** `2026-12-08-t1-kabul-formu.docx`, SHA-256 `63eef105f9b4dc43f06b74d12792f1f04eae504813ddfdd3fec928f5acb5130b`.
> Depo kopyasında yalnızca dosya üst verisindeki "son değiştiren" alanı (Word hesabının
> kişisel e-posta adresi) "Bilgi İşlem" ile değiştirildi. Belge içeriği ve diğer bütün
> parçalar aslıyla bayt bayt aynıdır; oluşturma ve değiştirme tarihleri korunmuştur.

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-12-08 | 1.0 | Oturumda doldurulan formdan depoya alındı; Word formun özeti ve üst verisi temizlenmiş kopyası (`KR-107`, #481) | Bilgi İşlem |
| 2026-12-09 | 1.1 | §4.1: T-10 başlığının eski anlamı notu (T1 modül sonu denetimi Ek B B-04, #485) | Bilgi İşlem |
| 2026-12-11 | 1.2 | §6: Word formun son değişiklik zamanı ile oturum arasındaki farkın teyidi (T1 modül sonu denetimi Ek C C-12, #486) | Bilgi İşlem |
