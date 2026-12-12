# Mimari Karar Kayıtları (ADR)

**Son güncelleme:** 2026-12-12
**İlgili süreç:** TEC.5 (Tasarım Tanımlama) — *"Design rationale"* çıktısı

---

## ADR nedir, neden tutuyoruz?

Bir **Mimari Karar Kaydı (Architecture Decision Record)**, önemli bir teknik kararın
*ne olduğunu*, *hangi bağlamda alındığını*, *hangi alternatiflerin değerlendirildiğini*
ve *hangi sonuçları doğurduğunu* kayda geçirir.

Bu proje için iki nedenle kritiktir:

1. **10–15 yıllık kullanım hedefi.** Bugün açık olan gerekçeler üç yıl sonra
   hatırlanmaz. "Neden AutoMapper kullanmamışlar?" sorusunun cevabı yazılı olmazsa,
   birisi onu geri ekler. ADR'ler `R-05` (bilgi tekelliği) riskinin ana önlemidir.
2. **TS ISO/IEC TS 33061 TEC.5.** Standart, tasarım sürecinin çıktıları arasında
   *"System/software design rationale"* kalemini sayar. ADR'ler bunun karşılığıdır.

## Kurallar

1. Her ADR `ADR-NNNN-<kisa-baslik>.md` biçiminde adlandırılır; numaralar yeniden
   kullanılmaz.
2. **Ek ve sınırlı değişiklik yerinde, karar değişikliği yeni ADR ile (`KR-099`).**
   - Kararı **genişleten veya netleştiren** değişiklik (gerçekleştirme notu, yeni bir alt
     kural, ölçülen değer) ADR'nin içinde yapılır. ADR'nin değişiklik geçmişine tarih,
     sürüm ve ilgili `KR-NNN` yazılır.
   - Kararı **tersine çeviren veya yerine başka bir çözüm koyan** değişiklik için yeni ADR
     yazılır. Eski ADR silinmez; durumu `Yerini aldı: ADR-NNNN` yapılır. Böylece kararın
     geçmişi korunur.
   - Hangisi olduğu belirsizse yeni ADR yazılır.
   - ADR'yi revize eden karar, karar defterindeki metninde bunu açıkça yazar:
     `ADR-NNNN §x bu kararla revize edildi`. Sınıflandırma ya yeni ADR'nin
     **Değiştirdiği:** satırıyla ya da revize edilen ADR'nin değişiklik geçmişinde
     `KR-099` gerekçesiyle kayda geçer.
   - **CI denetler (#389):** `doc-consistency-check.mjs`; T3'te iki kez, T1'de üçüncü kez
     ADR'ler kararların gerisinde kaldığı için (T1 geliştirme sonu denetimi TEC.5-9).
     Denetim şunlara bakar:
     - Bu dizindeki "Son değişiklik", ADR'nin değişiklik geçmişinin son satırıyla aynı.
     - Geçmişte anılan her `KR`, ADR başlığındaki "Karar defteri karşılığı" satırında var.
     - ADR'yi "bu kararla" revize eden karar sınıflandırılmış.
     - Revize edilen bir paydaş gereksinimine "İlgili gereksinimler" başlığında dayanan ADR,
       kararı anıyor.
     - **#495:** ADR geçmişinde değişiklik talebiyle gelen ya da değiştirilmiş bir kararı anan
       satırın kararı sınıflandırılmış: aynı ADR'nin geçmişinde `KR-099` gerekçeli bir satır ya da
       yeni ADR'nin **Değiştirdiği:** satırı. "Değiştirildi → KR-x" diyen kararın kimliği
       KR-x'in metninde geçiyor. Geçmiş tablolarında sürüm tekil ve artan, tarih azalmıyor.
3. Her ADR, `docs/karar-kayit-defteri.md` içindeki ilgili `KR-NNN` kayıtlarına atıf
   yapar. Karar defteri **ne** karar verildiğini, ADR **neden** karar verildiğini tutar.
4. Yeni ADR `docs/sablonlar/ADR-sablonu.md` şablonuyla oluşturulur.
5. ADR değişiklikleri de Pull Request ile yapılır (MAN.5, PA 2.2).

## Ne zaman ADR yazılır?

- Geri dönüşü pahalı bir karar alındığında (veri modeli, mimari, teknoloji)
- Bir kütüphane veya yaklaşım **reddedildiğinde** (bu, ileride tekrar gündeme
  gelmemesi için en az kabul kadar önemlidir)
- Alışılmışın dışında bir tercih yapıldığında
- Güvenlik veya KVKK etkisi olan bir tasarım kararında

Gündelik uygulama ayrıntıları (bir metodun adı, bir bileşenin yerleşimi) ADR konusu
değildir.

---

## Kayıtlı ADR'ler

| No | Başlık | Durum | Son değişiklik | Konu |
|---|---|---|---|---|
| [ADR-0001](ADR-0001-teknoloji-yigini.md) | Teknoloji Yığını | Kabul Edildi; PDF kütüphanesi → ADR-0023 | 2026-11-14 (0.3) | .NET 10 LTS, React 19, PostgreSQL; AutoMapper/MediatR/QuestPDF reddi |
| [ADR-0002](ADR-0002-cozum-yapisi-ve-katmanli-mimari.md) | Çözüm Yapısı ve Katmanlı Mimari | Kabul Edildi; modül düzeni → ADR-0016 | 2026-10-22 (0.3) | Modüler monolit, 4 katman, bağımlılık kuralları, mimari testi |
| [ADR-0003](ADR-0003-logo-entegrasyon-stratejisi.md) | LOGO Entegrasyon Stratejisi | Kabul Edildi | 2026-10-22 (0.3) | Salt okuma, yalıtım katmanı, 15 dk snapshot senkronizasyon, şema sapma denetimi |
| [ADR-0004](ADR-0004-veritabani-tasarim-standartlari.md) | Veritabanı Tasarım Standartları | Kabul Edildi | 2026-10-22 (0.3) | Adlandırma, tipler, soft delete, tarih aralıklı tablolar, migration kuralları |
| [ADR-0005](ADR-0005-cekirdek-veri-modeli.md) | Çekirdek Veri Modeli | Kabul Edildi | 2026-11-14 (0.6) | Kişi/İstihdam ayrımı, tarih farkındalığı, yönetici grafı |
| [ADR-0006](ADR-0006-kimlik-dogrulama-ve-oturum.md) | Kimlik Doğrulama, Üyelik ve Oturum | Kabul Edildi; §7'nin iki kuralı → ADR-0017 | 2026-11-14 (1.4) | Üyelik akışı, doğrulama kodu, parola politikası, JWT + yenileme jetonu |
| [ADR-0007](ADR-0007-yetkilendirme-modeli.md) | Yetkilendirme Modeli | Kabul Edildi | 2026-11-14 (0.6) | Rol (eylem) × Kapsam (satır); `404` tercihi; yetki sızıntısı testi; varsayılan politika oturum ister |
| [ADR-0008](ADR-0008-sir-ve-yapilandirma-yonetimi.md) | Sır ve Yapılandırma Yönetimi | Kabul Edildi | 2026-11-14 (0.3) | User Secrets / ortam değişkeni, `gitleaks`, açılışta doğrulama |
| [ADR-0009](ADR-0009-loglama-denetim-izi-ve-kvkk.md) | Loglama, Denetim İzi ve KVKK | Kabul Edildi; §7 → ADR-0018 | 2026-11-14 (0.11) | Üç kayıt türü, maskeleme, erişim kaydı, saklama ve imha |
| [ADR-0010](ADR-0010-api-sozlesmesi-ve-hata-yonetimi.md) | API Sözleşmesi ve Hata Yönetimi | Kabul Edildi | 2026-11-14 (0.4) | OpenAPI, Problem Details, sayfalama, eşzamanlılık; API'de HTTPS zorunluluğu (`KR-093`) |
| [ADR-0011](ADR-0011-test-stratejisi.md) | Test Stratejisi ve Kalite Kapıları | Kabul Edildi; §7 Veri sütunu → ADR-0018 | 2026-12-12 (0.40) | Test piramidi, kapsam eşikleri, Testcontainers, kalite kapısı tanımı ve tek kapı listesi |
| [ADR-0012](ADR-0012-bildirim-altyapisi.md) | Bildirim Altyapısı | Kabul Edildi | 2026-11-16 (0.7) | E-posta/SMS/uygulama içi, NetGSM standart servisi, dayanıklılık |
| [ADR-0013](ADR-0013-dosya-saklama.md) | Dosya Saklama ve Güvenlik Taraması | Kabul Edildi | 2026-11-14 (0.3) | NAS + `IFileStorage`, ClamAV, yükleme/indirme denetimleri |
| [ADR-0014](ADR-0014-raporlama-ve-disa-aktarma.md) | Raporlama ve Dışa Aktarma | Kabul Edildi; §1 PDF kütüphanesi → ADR-0023 | 2026-11-14 (0.4) | ClosedXML + SkiaSharp (ADR-0023), `export` izni, dışa aktarma kaydı |
| [ADR-0015](ADR-0015-frontend-mimarisi.md) | Frontend Mimarisi ve Arayüz İlkeleri | Kabul Edildi | 2026-12-11 (0.4) | Modül bazlı yapı, TanStack Query, ortak bileşenler, kullanılabilirlik |
| [ADR-0016](ADR-0016-modul-siniri-denetimi.md) | Modül Sınırının Denetimi | Kabul Edildi | 2026-10-22 (0.2) | Bildirilen bağımlılık tablosu; ölçülen ve bildirilen bağımlılıkların birebir karşılaştırılması |
| [ADR-0017](ADR-0017-iki-adimli-dogrulama-kullanici-tercihi.md) | İki Adımlı Doğrulamanın Kullanıcı Tercihine Bağlanması | Kabul Edildi | 2026-10-14 (1.0) | Parametre yalnızca kullanıma açar; kullanıcı kodla açar, parolayla kapatır; İK kurtarması (`KR-104`) |
| [ADR-0018](ADR-0018-ortamlarin-verisi.md) | Ortamların Verisi | Kabul Edildi | 2026-10-14 (1.0) | Yerel geliştirme ve UAT gerçek personel verisiyle; CI sentetik (`KR-108`) |
| [ADR-0019](ADR-0019-personel-verisine-erisim-kapsam-ve-alan-gorunurlugu.md) | Personel Verisine Erişim: Kapsam ve Alan Görünürlüğü | Kabul Edildi | 2026-11-16 (1.6) | `All`/`Self` kapsam, kapsamlı sorgu, tek görünürlük politikası (yanıt, filtre, dışa aktarma); liste erişim kaydında kişi kimlikleri (`KR-121`) |
| [ADR-0020](ADR-0020-ozel-nitelikli-verinin-sifrelenmesi.md) | Özel Nitelikli Verinin Şifrelenmesi | Kabul Edildi | 2026-11-14 (1.6) | Kan grubu AES-256-GCM, ayrı anahtar, AAD, blind index yok; yerelde senkronize edilmez (`KR-122`) |
| [ADR-0021](ADR-0021-t1-veri-modeli-genislemesi.md) | T1 Veri Modeli Genişlemesi | Kabul Edildi; §2 atama dönemleri → ADR-0024 | 2026-12-11 (1.10) | Kaynağa göre tablo ayrımı, tarih aralıklı atama (LOGO görevlendirme geçmişinin yansıması) ve görev, fotoğraf özeti ve küçük hâli, Türkçe karaktersiz arama (`KR-123`) |
| [ADR-0022](ADR-0022-t1-yatay-cekirdekler.md) | T1'de Kurulan Yatay Çekirdekler | Kabul Edildi | 2026-11-14 (1.8) | Referans veri, denetim kaydı görüntüleme, İK'ya bildir ve uygulama içi bildirim, dışa aktarma, parametreler (`KR-124`) |
| [ADR-0023](ADR-0023-pdf-raporlarinin-skiasharp-ile-uretilmesi.md) | PDF Raporlarının SkiaSharp ile Üretilmesi | Kabul Edildi | 2026-11-14 (1.0) | PDFsharp/MigraDoc AGPL-3.0'a geçti; PDF SkiaSharp ile, Noto Sans gömülü; SixLabors.Fonts 1.x'e sabit (`KR-131`) |
| [ADR-0024](ADR-0024-atama-donemlerinin-logo-gorevlendirme-gecmisinden-esitlenmesi.md) | Atama Dönemlerinin LOGO Görevlendirme Geçmişinden Eşitlenmesi | Kabul Edildi | 2026-12-11 (1.0) | Firma, şube, birim ve ünvan dönemleri yalnızca `LH_001_ASSIGN`'dan; her senkronizasyonda eşitleme, farklı dönem silinir (`KR-148`) |

---

## Birbirini etkileyen kararlar

Bir ADR'yi değiştirmeden önce hangi kararların etkileneceğini görmek için:

| Değişirse | Etkilenenler |
|---|---|
| ADR-0003 (LOGO stratejisi) | ADR-0005 (veri modeli), ADR-0006 (üyelik kimlik kaynağı) |
| ADR-0004 (veritabanı standartları) | ADR-0005, ADR-0009 (denetim tabloları) |
| ADR-0005 (çekirdek veri modeli) | ADR-0006 (hesap–kişi), ADR-0007 (kapsam hesabı) — **en geniş etki** |
| ADR-0007 (yetkilendirme) | ADR-0010 (`404` davranışı), ADR-0013 (dosya erişimi), ADR-0014 (rapor kapsamı) |
| ADR-0009 (loglama/KVKK) | ADR-0012 (bildirim kaydı), ADR-0013 (dosya erişim kaydı), ADR-0014 (dışa aktarma kaydı) |
| ADR-0010 (API sözleşmesi) | ADR-0015 (frontend tip üretimi ve hata yönetimi) |

---

## Gözden geçirme tetikleyicileri

Bazı kararlar belirli bir varsayıma dayanır. Varsayım değişirse karar yeniden
değerlendirilmelidir:

| ADR | Varsayım | Değişirse |
|---|---|---|
| ADR-0006 | Uygulama **yalnızca yerel ağda** çalışacak | İnternete açılırsa 2FA'nın varsayılan olarak **açık** olması değerlendirilir. 2FA geliştirildi: parametre (PRM-KML-08) yalnızca kullanıma açar, her kullanıcı kendi hesabında açar; varsayılan kapalı (`KR-069`, `KR-104`) |
| ADR-0003 | LOGO tablo yapısı sabit; tek `LH_001_PERSON` tablosu var | Firma bazlı tablo eklenirse eşleme yaklaşımı gözden geçirilir |
| ADR-0012 | NetGSM hesabında OTP paketi yok | Paket tanımlanırsa doğrulama kodları OTP servisine taşınabilir |
| ADR-0014 | Rapor hacmi 50.000 satırın altında | Aşılırsa arka planda üretim modeline geçilir |
| ADR-0001 | Kullanılan paketlerin lisansları izin verici | Bir paket ticari lisansa geçerse alternatif değerlendirilir |

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-09-06 | 0.1 | İlk oluşturma; ADR-0001…ADR-0015 dizini | Bilgi İşlem |
| 2026-10-04 | 0.2 | Kural 2: ek ve sınırlı değişiklik yerinde, karar değişikliği yeni ADR ile (`KR-099`); dizine son değişiklik sütunu; ADR-0006 gözden geçirme tetikleyicisi 2FA geliştirmesine göre güncellendi (#133) | Bilgi İşlem |
| 2026-10-05 | 0.3 | ADR-0016 eklendi; ADR-0002 durumu (#171) | Bilgi İşlem |
| 2026-10-14 | 0.4 | Dizinde ADR-0006 son değişikliği 1.1 (10.10.2026) olarak düzeltildi; varsayımlar tablosunda 2FA kullanıcı tercihine bağlı (`KR-104`) (#214) | Bilgi İşlem |
| 2026-10-14 | 0.5 | ADR-0017 ve ADR-0018 eklendi; ADR-0006 ve ADR-0011 durumları (`KR-099`, #212) | Bilgi İşlem |
| 2026-10-14 | 0.6 | ADR-0009 durumu ve son değişikliği (#215) | Bilgi İşlem |
| 2026-10-15 | 0.7 | ADR-0010 (KR-093 gerçekleştirme notu) ve ADR-0011 (§6 kalite kapısı tanımı) son değişiklikleri (`KR-111`, #217) | Bilgi İşlem |
| 2026-10-15 | 0.8 | ADR-0011 son değişikliği (#235) | Bilgi İşlem |
| 2026-10-21 | 0.9 | ADR-0007 0.3 (#244) | Bilgi İşlem |
| 2026-10-22 | 0.10 | ADR-0019…0022 eklendi (T1 tasarım kararları, #245); ADR-0005, 0007, 0009, 0010, 0012, 0013, 0014'e atıf notları | Bilgi İşlem |
| 2026-10-22 | 0.11 | ADR-0022 1.2: ikinci bildirim türü (#274) | Bilgi İşlem |
| 2026-10-23 | 0.12 | ADR-0019 1.3 ve ADR-0022 1.3: İK izinleri (`KR-128`, #278) | Bilgi İşlem |
| 2026-10-23 | 0.13 | ADR-0020 1.3, ADR-0022 1.4: kan grubu kodları referans veride (`KR-129`, #280) | Bilgi İşlem |
| 2026-10-24 | 0.14 | ADR-0021 1.3: atamada firma ve tarih aralığı kuralları (#284, #285) | Bilgi İşlem |
| 2026-11-14 | 0.15 | ADR-0023 eklendi (`KR-131`, `KR-141`); ADR-0001 ve 0014 durumları; dizin 17 ADR'de geçmişle eşitlendi; kural 2'ye sınıflandırma kalıbı ve CI denetimi (T1 geliştirme sonu denetimi TEC.5-9, TEC.5-10; #389) | Bilgi İşlem |
| 2026-11-15 | 0.16 | ADR-0011 son değişikliği: §6 kapı listesi güncellendi ve CI denetimine bağlandı (#413) | Bilgi İşlem |
| 2026-11-16 | 0.17 | ADR-0019 son değişikliği: §6 elle sicil sırası (`KR-146`, #424) | Bilgi İşlem |
| 2026-11-16 | 0.18 | ADR-0021 1.8: HRMS öncesi dönemler LOGO görevlendirme geçmişinden (`KR-147`, #425) | Bilgi İşlem |
| 2026-11-16 | 0.19 | ADR-0011 son değişikliği: §6 A31 sağlık ucu bekleme (#430) | Bilgi İşlem |
| 2026-11-17 | 0.19.1 | ADR-0021 1.9: atama dönemleri tamamen LOGO görevlendirme geçmişinin yansıması (`KR-148`, #432) | Bilgi İşlem |
| 2026-11-18 | 0.20 | ADR-0011 son değişikliği: §6 A5 süreli istisna (`KR-149`, #434) | Bilgi İşlem |
| 2026-11-18 | 0.21 | ADR-0011 son değişikliği: §6 A23 bağlı issue'nun milestone'u (#438) | Bilgi İşlem |
| 2026-11-18 | 0.22 | ADR-0011 son değişikliği: §6 A31 kapsayıcı sağlık okuması (#441) | Bilgi İşlem |
| 2026-11-18 | 0.23 | ADR-0011 son değişikliği: §6 A31 komut ikamesinde koşul zinciri (#444) | Bilgi İşlem |
| 2026-11-19 | 0.24 | ADR-0011 son değişikliği: §6 A21 (7) ve (8) sunucu yolları (#446) | Bilgi İşlem |
| 2026-11-19 | 0.25 | ADR-0011 son değişikliği: §6 A31 kurulum disk koruması (#450) | Bilgi İşlem |
| 2026-11-19 | 0.26 | ADR-0011 son değişikliği: §6 A31 "Dağıtan" tek kaynaktan (#451) | Bilgi İşlem |
| 2026-11-19 | 0.27 | ADR-0011 son değişikliği: §6 A34 paket arşivinde yeniden deneme (#455) | Bilgi İşlem |
| 2026-11-20 | 0.28 | ADR-0011 son değişikliği: §6 A35 ve B5 YAKLAŞIM açık noktaları (#408) | Bilgi İşlem |
| 2026-11-20 | 0.29 | ADR-0011 son değişikliği: §6 A36 amaçlanmayan kapatma ifadesi (#460) | Bilgi İşlem |
| 2026-11-21 | 0.30 | ADR-0011 son değişikliği: §6 A21 (9) kural denetim envanteri (#72) | Bilgi İşlem |
| 2026-11-21 | 0.31 | ADR-0011 son değişikliği: §6 A37 ve B1 birleştirme kuralları (#463) | Bilgi İşlem |
| 2026-11-22 | 0.32 | ADR-0015 son değişikliği: §2 adres çubuğu durumu (#469) | Bilgi İşlem |
| 2026-11-22 | 0.33 | ADR-0011 son değişikliği: §6 A3 günlük şablonu denetimi (#464) | Bilgi İşlem |
| 2026-11-22 | 0.34 | ADR-0011 son değişikliği: §6 küçük kural denetimleri, B6 (#465) | Bilgi İşlem |
| 2026-12-01 | 0.35 | ADR-0011 son değişikliği: §6 A21 (12) sertifika komutunda dağıtım kancası (#386) | Bilgi İşlem |
| 2026-12-09 | 0.36 | ADR-0011 son değişikliği: §6 A21 (13) belgenin ilk satırı başlık; A20 kabul edilen modülün SYG baseline'ı (#485) | Bilgi İşlem |
| 2026-12-10 | 0.37 | ADR-0011 son değişikliği: §6 B7 zamanlanmış CI; A21 (6) zamanlamalar (#500) | Bilgi İşlem |
| 2026-12-10 | 0.38 | ADR-0011 son değişikliği: §6 A21 (8) "Yer" tabloları, A31 doğrulama betiği (#490) | Bilgi İşlem |
| 2026-12-10 | 0.39 | ADR-0011 son değişikliği: §6 A21 (15) entegrasyon raporu (#488) | Bilgi İşlem |
| 2026-12-10 | 0.40 | ADR-0011 son değişikliği: §6 A21 (14) durum raporu iletimi (#487) | Bilgi İşlem |
| 2026-12-11 | 0.41 | ADR-0011 son değişikliği: §6 A38 hata kaydında sınıf taraması (#491) | Bilgi İşlem |
| 2026-12-11 | 0.42 | ADR-0015 son değişikliği: §2 kişi kaydı yenilemesi ve sorgu anahtarı lint kuralları (#506) | Bilgi İşlem |
| 2026-12-11 | 0.43 | ADR-0024 eklendi (`KR-147`, `KR-148`, `KR-157`); ADR-0021 durumu; ADR-0011 son değişikliği: §6 A21 (16); ADR-0012 hücresi geçmişin son satırına (0.7) eşitlendi; kural 2'ye karar ve geçmiş tutarlılığı denetimi; geçmişte iki "0.19" satırı sıraya kondu, sonraki 0.19.1 oldu (#495) | Bilgi İşlem |
| 2026-12-11 | 0.44 | ADR-0011 son değişikliği: §6 A21 (17) kabul kanıtı (#486) | Bilgi İşlem |
| 2026-12-11 | 0.45 | ADR-0011 son değişikliği: §6 A39, A40, B8 (#489) | Bilgi İşlem |
| 2026-12-11 | 0.46 | ADR-0011 son değişikliği: §6 B2, B3, A19 (#492) | Bilgi İşlem |
| 2026-12-11 | 0.47 | ADR-0011 son değişikliği: §6 A41, A42 (#493) | Bilgi İşlem |
| 2026-12-12 | 0.48 | ADR-0011 son değişikliği: §6 B1 inceleme notu uyarısı (#494) | Bilgi İşlem |
| 2026-12-12 | 0.49 | ADR-0011 son değişikliği: §6 A43 imaj çekmede yeniden deneme (#513) | Bilgi İşlem |
| 2026-12-12 | 0.50 | ADR-0011 son değişikliği: §6 A21 (17), (18), A44, B3 (#496) | Bilgi İşlem |
| 2026-12-12 | 0.51 | ADR-0011 son değişikliği: §6 A21 (20), (18)–(19) yeniden numaralandı (#487) | Bilgi İşlem |
| 2026-12-12 | 0.52 | ADR-0011 son değişikliği: §6 A41 izin listesi senaryosu (#477) | Bilgi İşlem |
