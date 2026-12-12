# Kural Denetim Envanteri

**Belge kimliği:** MAN.8-KDE
**Süreç:** MAN.8 — Kalite Güvencesi
**Son güncelleme:** 2026-12-12
**Kapsam:** `CONTRIBUTING.md` 1.17'daki her kural (§2); proje yönetimi kuralları (§2.1, #487)
**Karşıladığı öznitelik maddeleri:** `MAN.8.BP5` (problemlerin eğilimi ve önlenmesi); `PA 2.2 (c)` (bilginin kontrolü)

> **Bu belge neyi cevaplar?** CONTRIBUTING'deki her kural için: **bu kural otomatik
> denetleniyor mu?** Denetlenmiyorsa üç karardan biri yazılır: otomatikleştir (issue ile),
> incelemeye bırak (gerekçeyle) veya kuralı kaldır/değiştir.
>
> **Neden var?** Aynı kök neden tekrar tekrar görüldü: kural yazılıydı ama denetlenmiyordu ve
> alışkanlık kuralın yerini aldı. Milestone (#17), PR başlığı (#44), dal adı (#67); T3'te
> etiketler ve başlık tarihleri (T3 modül sonu denetimi O-2, O-3); T1'de bağlı issue'nun
> milestone'u (#438) ve commit mesajındaki kapatma ifadesi (#460). CI'a bağlanan kurallar
> tuttu, bağlanmayanlar 8–10 günde aşındı.

---

## 1. Denetim türleri

| Tür | Anlamı | Atlatılabilir mi? |
|---|---|---|
| **CI** | PR denetimi düşer; ADR-0011 §6 A satırı | Free planında özel depoda birleştirme engellenemez (`KR-055`); kırmızı PR'ın birleştirilmesi B1'de kayda geçer (K-33) |
| **CI (tespit)** | `main`'de veya zamanlanmış çalışır, kayıt açar; ADR-0011 §6 B satırı | Hayır; sonradan kayda geçer |
| **Ayar** | GitHub depo ayarı | Yalnızca depo yöneticisi değiştirebilir |
| **Kanca** | Yerel `commit-msg` / `pre-push` (CONTRIBUTING §0) | Evet; kurulmamış olabilir. Sonuçları CI'da yakalanır |
| **Test** | Backend veya ön yüz testi; CI'da A3, A10, A17 içinde çalışır | Hayır |
| **Platform** | GitHub kendisi uygular | Hayır |
| **Elle** | Kayıt üreten kontrol listesi (sürüm kontrol listesi gibi) | Kaydın varlığı denetimde görülür |
| **İnceleme** | Yalnızca kod incelemesinde (CONTRIBUTING §7) | Evet; tek kişilik düzende bağımsız değil (`R-23`) |

---

## 2. Envanter

Kural numaraları kalıcıdır; kural kaldırılsa da numara yeniden kullanılmaz.

| No | Kural | Bölüm | Denetim | Kapı / dayanak | Karar |
|---|---|---|---|---|---|
| K-01 | Git kancaları kurulur | §0 | Yok | — | İncelemeye bırak: yerel kurulum sunucudan görülemez. Kancasız çalışmanın sonuçları CI'da yakalanır (K-02 için B1, K-22 için A22) |
| K-02 | `main`'e doğrudan yazılmaz; her değişiklik PR ile gelir | §1, §11 | Kanca, CI (tespit) | `pre-push`; B1 | — |
| K-03 | `main` kırmızıysa veya doğrulanmadıysa kayıt açılır | §1.1 | CI (tespit) | B2, B3 | — |
| K-04 | `main` kırmızıyken özellik birleştirilmez | §1.1 | CI, CI (tespit) | A37; B1 (#463) | — |
| K-05 | `main` düzeltmesi ayrı PR'dır; neden, etki ve önlem issue'ya yazılır | §1.1 | İnceleme | Düzeltici faaliyet şablonu alanları | İncelemeye bırak: içerik yargısıdır; şablonun zorunlu alanları yapıyı sağlar |
| K-06 | Her değişiklik bir issue'ya bağlıdır; issue'suz PR olmaz | §2, §11 | CI | A24, A25 | — |
| K-07 | Birleştirme yalnızca squash ile yapılır | §2, §5 | Ayar | 21.11.2026'dan beri birleştirme commit'i ve rebase kapalı | — |
| K-08 | Dal birleştirmeden sonra silinir | §2, §5 | Ayar | 21.11.2026'dan beri birleştirmede otomatik silinir | — |
| K-09 | Dal adı `<tür>/<issue-no>-<açıklama>`; numara bağlı issue'lardan biri | §3 | CI | A25 | — |
| K-10 | Dallar kısa ömürlüdür (1–3 gün, en fazla bir hafta); büyük modül parçalara bölünür | §3.1 | İnceleme | Boyut A29 dolaylı | İncelemeye bırak: tek geliştiricili düzende uzun dal çatışma olarak hemen görünür; bölünmeyi PR boyutu sınırı zorlar |
| K-11 | `develop` veya `release` dalı kullanılmaz | §3.1 | CI | A25 (dal önekleri) | — |
| K-12 | Tanımlayıcılar, yapılandırma anahtarları ve kod dosyası adları İngilizce (`KR-058`) | §3.2 | Test (kısmen), İnceleme | A3 `AsciiIdentifierTests`; A10 `asciiIdentifiers.test.ts` (#465) | İncelemeye bırak (kalan kısım): Türkçe sözcüklü ASCII tanımlayıcı; sözcük dilini güvenilir ayırmak mümkün değil |
| K-13 | Yorumlar, XML belgeleri, kullanıcı iletileri ve belgeler Türkçe | §3.2, §8 | İnceleme | — | İncelemeye bırak: dil yargısıdır |
| K-14 | Uygulanmış migration'ın adı değiştirilmez | §3.2 | İnceleme | — | İncelemeye bırak: migration seyrek eklenir; ad değişikliği PR farkında silme ve ekleme olarak açıkça görünür |
| K-15 | Kişisel veri günlüğe yalnızca nesne olarak (`{@Nesne}`) veya maskelenerek verilir | §3.3 | Test (kısmen), İnceleme | A3: `LogTemplatePersonalDataTests` (#464), `MaskingDestructuringPolicyTests`, `IdentityLogMaskingTests` | İncelemeye bırak (kalan kısım): `{Value}` gibi genel ada verilen kişisel veri; adından içeriği anlaşılmaz |
| K-16 | Hassas alanlar `[PersonalData]` / `[Secret]` ile işaretlenir | §3.3 | Test | `DataClassificationTests` (personel varlıkları) | — Diğer modüllerin varlıkları eklendikçe testin kapsamı genişletilir (modül DoD'si) |
| K-17 | Kişisel veri dışarı çıkıyorsa erişim kaydı yazılır; dışa aktarmada kayıt sayısı zorunlu | §3.4 | Test (kısmen), İnceleme | `AccessLogTests`; DoD "denetim izi ve erişim kaydı" maddesi | İncelemeye bırak: bir sorgunun kişisel veri döndürüp döndürmediğini yalnızca kullanım senaryosu bilir |
| K-18 | Erişim kaydı yazılamazsa veri sunulmaz (fail-closed, `KR-061`) | §3.4 | Test | `AccessLogTests.A_failed_write_is_not_swallowed` | — |
| K-19 | Kapsam dışı kayıt `404` döner; iletide kimlik yok | §3.5 | Test, CI | Yetki sızıntısı testi (DoD atlanamaz maddesi, A28) | — |
| K-20 | Kullanıcı iletisi yalnızca tanımlı istisnalarda; diğerleri genel ileti ve `traceId` (`KR-062`) | §3.5 | Test | Merkezi işleyici; `ProblemDetailsTests` | — |
| K-21 | Doğru istisna türü seçilir (`400` biçim, `422` iş kuralı, `409` durum) | §3.5 | İnceleme | — | İncelemeye bırak: iş kuralı yargısıdır |
| K-22 | Commit mesajı Conventional Commits biçiminde; özet en fazla 72 karakter | §4, §5.1 | Kanca, CI | `commit-msg`; A22 (`main`'e giren konu satırı PR başlığıdır, 21.11.2026 ayarı) | — |
| K-23 | Özet küçük harfle başlar, sonunda nokta yok | §4 | Kanca ve CI | A22 (#465) | — |
| K-24 | Commit gövdesi "neden"i anlatır | §4 | İnceleme | — | İncelemeye bırak: içerik yargısıdır. Gövdedeki `Refs:` dipnotu zorunluluğu kaldırıldı (CONTRIBUTING 1.12): son 80 commit'in 9'unda vardı, 80'inin konu satırında issue numarası var |
| K-25 | Kırıcı değişiklikte `!` kullanılır | §4 | İnceleme | — | İncelemeye bırak: kırıcılık yargısıdır; API değişikliği A18'de görünür |
| K-26 | PR başlığı Conventional Commits, issue biçimi değil | §5, §5.1 | CI | A22 | — |
| K-27 | PR şablonu doldurulur | §5 | CI | A32 | — |
| K-28 | Görev ve hata issue'su kapatma ifadesiyle, gereksinim issue'su `Refs` ile bağlanır | §5, §5.2 | CI | A24 bağlantının varlığı; A37 gereksinim kapatılamaz (#463) | — |
| K-29 | PR'ın ve bağlı issue'nun milestone'u | §5, §5.2 | CI | A23 | — |
| K-30 | Değişiklik talebinde paydaş onayı birleştirmeden önce kayıtlı | §5 | CI, CI (tespit) | A26, B1 | — |
| K-31 | PR'da `tur:` ve `surec:`; kapatılan issue'da `tur:` | §5 | CI | A27 | — |
| K-32 | 1.500 satırı aşan PR'da boyut gerekçesi; onayda "İncelenen:" satırı değişen alanları adlandırır (`KR-159`) | §5 | CI, CI (tespit) | A29, B1 (alan uyumsuzluğu uyarı, #494) | — |
| K-33 | Tüm kalite kapıları geçmeden birleştirilmez | §5, §11 | CI (tespit) | B1 (#463) | — Önleyici değil: Free planında birleştirme engellenemez (`KR-055`) |
| K-34 | Birleştirmeden önce onay yorumu; yalnızca inceleyen yazar (`KR-096`) | §5 | CI (tespit) | B1 | — |
| K-35 | Kapatma ifadesi yalnızca "Bağlantılı issue" bölümünde; commit mesajında yalnızca kapatılan issue için | §5.2 | CI | A36 | — |
| K-36 | Taslak PR birleştirilemez | §5.3 | Platform | GitHub | — |
| K-37 | Tamamlanma Tanımının bütün maddeleri işaretli veya gerekçeyle üstü çizili | §6 | CI | A28, A32, A33 | — |
| K-38 | İşaretlenen DoD maddesi gerçekten yapılmıştır | §6 | CI (kısmen), İnceleme | A21 (16) karar durumu ve SYG başlığı (#495); A21 PG §2 sayımı (#392); değişiklik talebi PR'ında kontrol listesi iş özetinde (CONTRIBUTING §7, #494) | İncelemeye bırak (kalan kısım): maddenin içeriğinin doğruluğu. Ölçülebilir parçalar A21'e bağlandı; atlanamaz maddelerin karşılığı testlerle görünür (K-19, K-15) |
| K-39 | Kod inceleme kontrol listesi uygulanır | §7 | İnceleme, Test (kısmen) | Mimari testleri (A3: katman sınırı, uç nokta yetkisi, veri sınıflandırması), A13 migration, A16 sır | İncelemeye bırak: liste incelemenin kendisidir; otomatikleşebilen maddeler testlere taşındı |
| K-40 | Her yaşayan belgede "Son güncelleme" ve değişiklik geçmişi; ikisi tutarlı | §8 | CI | A21 (1) tutarlılık, A21 (10) varlık (#465) | — Muaf: tarihli kayıt ve raporlar (tarih dosya adındadır), şablonlar, ADR'ler (tarih ADR dizininde, A21 (3)) |
| K-41 | Tarih biçimi `YYYY-AA-GG` | §8 | CI (kısmen) | A21 (1) başlık ve geçmiş satırları | İncelemeye bırak: metin içi tarihler Türkçe yazımla (`20.11.2026`) da geçer; kural belge üst verisi içindir |
| K-42 | Kimlik önekleri (`PG-`, `SYG-`, `ADR-`, `KR-`, `R-`, `TS-`) | §8 | CI (kısmen) | A20, A21 (2), (3) | — |
| K-43 | Sır, parola veya bağlantı dizesi yazılmaz | §8, §11 | CI | A16 (`gitleaks`) | — |
| K-44 | Gerçek kişisel veri örneği yazılmaz; test verisi değildir; kişisel veri dosyası depoya eklenmez | §8, §11 | CI (kısmen), İnceleme | A21 (11) veri dosyası yalnızca `kayitlar/` altında (#465) | İncelemeye bırak (kalan kısım): metin içindeki örneğin gerçek kişi olup olmadığı |
| K-45 | Yeni mimari karar ADR şablonuyla yazılır | §8 | CI (kısmen) | A21 (3) ADR dizini | İncelemeye bırak: kararın ADR gerektirip gerektirmediği yargıdır (DoD maddesi) |
| K-46 | Semantic Versioning; açıklamalı etiket; CHANGELOG eşleşir; UAT etiketten kurulur | §9 | Elle (kısmen betik) | Sürüm kontrol listesi §A; kurulum betiği çalışan imajın commit'ini etiketle karşılaştırır | İncelemeye bırak: yılda birkaç sürüm; kontrol listesi her adımın kaydını üretir |
| K-47 | Issue'larda `tur:`, `surec:` (ve `oncelik:`) etiketleri; `surec:` boş bırakılmaz | §10 | CI (tespit) | B4 `[HATA]` kaydı; B6 bütün açık issue'lar (#465) | — Not yazılır, engellemez: şablon milestone atayamaz, iş akışlarının açtığı kayıtlara milestone sonradan verilir (#438) |
| K-48 | `main` geçmişi zorla gönderimle değiştirilmez | §11 | CI (tespit) | B1 (#463) | — |
| K-49 | Testsiz yeni yetenek olmaz | §11 | CI (kısmen) | Kapsam eşikleri A4, A10 | İncelemeye bırak: eşik genel kapsamı tutar, tek yeteneğin testini değil; DoD "birim testleri" maddesi |
| K-50 | Bu envanter CONTRIBUTING'in her bölümünü kapsar; atıf yapılan kapılar ADR-0011 §6'da vardır | §12 | CI | A21 (9) | — |
| K-51 | `main` çalışması elle iptal edilmez; takılan çalışmada yordam izlenir | §1.1 | CI (tespit, kısmen) | B2: `main`'in başına ait iptal kayıt açar; eski commit iptali, baş doğrulanmışsa çalışma özetine not olur (#492) | İncelemeye bırak (kalan kısım): GitHub API'si iptal edeni vermiyor; eski commit iptali `main`'i doğrulanmamış bırakmadığından not yeterli |

### 2.1 Yönetim kuralları (#487)

CONTRIBUTING dışındaki proje yönetimi kuralları. T1 modül sonu denetimi (A-01, A-13) bu kuralların yalnızca belgede kaldığını buldu: durum raporu 2 ve 3 iletilmedi, Üst Yönetim'in istenen kararlarını Bilgi İşlem verdi. Bölüm sütunu ilgili YAKLAŞIM belgesini gösterir. Kapı sütunu ve numaralar §2'deki gibi denetlenir (A21 (9)). §3'teki sayımlar yalnızca §2'yi kapsar.

| No | Kural | Bölüm | Denetim | Kapı / dayanak | Karar |
|---|---|---|---|---|---|
| Y-01 | Durum raporu Üst Yönetim'e iletilir; iletim tarihi rapora yazılır. Yeni rapor eklenirken öncekilerin iletimi boş kalamaz (`KR-101`) | MAN.2 YAKLAŞIM §2.5 | CI | A21 (14) | — |
| Y-02 | Karar, RACI §3.2'de o konunun onaylayanı (A) tarafından verilir; başka rol verdiyse karar teyit bekler | RACI §3.2; karar defteri kural 5 | CI | A21 (20): KR-161'den itibaren kaynakta RACI satırı ve karar veren; A değilse `Teyit bekliyor` ya da tarihli teyit; bekleyen karar sonraki durum raporunda (#487) | — |
| Y-03 | Puanı 6'nın altına indiren yeniden puanlama ile risk kabulü aynı kişideyse Üst Yönetim teyidi gerekir | MAN.4 YAKLAŞIM §2.4 | CI | A21 (20): "Riskin kabul edilmesi" satırında A önceki puana göre (`puan 6 → 3` ise Üst Yönetim) (#487) | — |
| Y-04 | Plan §5.2'de hedef tarihi kalın ve tarihli yazılır; kabul oturumu tarihi aday etiketlenmeden önce kesinleşir; hedef geçince sapma analizi yapılır | MAN.2 YAKLAŞIM §2.4 | CI ve CI (tespit) | A40, B8 (#489) | — |
| Y-05 | Risk niteliğindeki olay deftere işlenir; `[HATA]` ve `[DÜZELTİCİ]` kaydı ilgili riski anar ya da risk olmadığını gerekçelendirir | MAN.4 YAKLAŞIM §2.5 | CI ve CI (tespit) | A39, B4 (#489) | — |

---

## 3. Özet

| Denetim | Kural |
|---|---|
| Tam otomatik (CI, CI tespit, Ayar, Kanca ve CI, Test, Platform) | 31 |
| Kısmen otomatik; kalan kısmı için karar yazılı | 12 |
| Otomatik denetimi yok | 8 |
| — bunlardan otomatikleştirilecek | 0 |
| — bunlardan gerekçeyle incelemede (K-01, K-05, K-10, K-13, K-14, K-21, K-24, K-25) | 8 |
| **Toplam** | **51** |

**Kararlar:**
- **Otomatikleştir:** 10 kural, 3 issue. #463 birleştirme kuralları (K-04, K-28, K-33, K-48; 21.11.2026'da tamamlandı). #464 günlükte kişisel veri (K-15; 21.11.2026'da tamamlandı). #465 küçük denetimler (K-12, K-23, K-40, K-44, K-47; 22.11.2026'da tamamlandı). Otomatikleştirilecek kural kalmadı.
- **Ayarla zorlandı (21.11.2026):** K-07 yalnızca squash, K-08 dal silme, K-22 squash konu satırı PR başlığından.
- **Kural değişti:** K-24 commit gövdesinde `Refs:` dipnotu artık zorunlu değil.
- **İncelemeye bırakılan** kuralların ortak gerekçesi: içerik veya dil yargısı. Biçimi değil anlamı ilgilendiriyorlar.

---

## 4. Güncel tutma

- CONTRIBUTING'e kural eklenir veya değişirse aynı PR'da bu tabloya satır eklenir ya da satır güncellenir.
- CI, CONTRIBUTING'in numaralı her bölümünün tabloda en az bir kez geçtiğini ve tablodaki her A/B kapısının ADR-0011 §6'da bulunduğunu denetler (A21 (9), `doc-consistency-check.mjs`).
- Bir "Otomatikleştir" issue'su kapanınca satırın Denetim ve Kapı sütunları güncellenir.
- Modül sonu süreç denetiminde (MAN.8 YAKLAŞIM §2.3) bu tablo gözden geçirilir. İncelemeye bırakılan bir kural ihlal edildiyse kararı yeniden değerlendirilir.

---

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-11-21 | 1.0 | İlk oluşturma: CONTRIBUTING 1.12'deki 50 kural; on kural için üç issue (#463, #464, #465); üç depo ayarı (#72) | Bilgi İşlem |
| 2026-11-21 | 1.1 | K-04, K-28, K-33, K-48 denetimde (A37, B1; #463); özet sayılar | Bilgi İşlem |
| 2026-11-21 | 1.2 | K-15 hassas adlı ham yer tutucu A3'te (#464) | Bilgi İşlem |
| 2026-11-22 | 1.3 | K-12, K-23, K-40, K-44, K-47 denetimde (A3, A10, A21 (10), (11), A22, B6; #465); özet sayılar | Bilgi İşlem |
| 2026-12-10 | 1.4 | §2.1 yönetim kuralları: Y-01 durum raporu iletimi CI'da (A21 (14)); Y-02 ve Y-03 otomatikleştirilecek (#487) | Bilgi İşlem |
| 2026-12-11 | 1.5 | §2.1: Y-04 plan hedef tarihleri (A40, B8) ve Y-05 olay → risk defteri (A39, B4) (#489) | Bilgi İşlem |
| 2026-12-11 | 1.6 | K-51 `main` çalışması elle iptal edilmez (B2, #492); kapsam CONTRIBUTING 1.16; özet sayılar | Bilgi İşlem |
| 2026-12-12 | 1.7 | K-38 kısmen otomatik (A21 (16), değişiklik talebi kontrol listesi); K-32 inceleme notu alanları (`KR-159`); kapsam CONTRIBUTING 1.17; özet sayılar (#494) | Bilgi İşlem |
| 2026-12-12 | 1.8 | §2.1: Y-02 ve Y-03 CI'da (A21 (20), #487) | Bilgi İşlem |
