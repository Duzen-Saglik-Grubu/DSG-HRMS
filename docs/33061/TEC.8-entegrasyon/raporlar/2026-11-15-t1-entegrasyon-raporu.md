# T1 Personel Yönetimi — Entegrasyon Raporu

**Belge kimliği:** TEC.8-RPR-2026-11-15-T1
**Süreç:** TEC.8 — Entegrasyon (`TEC.8.BP2`, `BP3`)
**Entegre edilen sürüm:** `v0.3.0` = `v0.3.0-rc.1` (commit `42d62bf`), UAT'de 18.11.2026 19:05 UTC'den beri (`TEC.10-gecis/kayitlar/uat-dagitim-kaydi.md`); İK kabulü 08.12.2026 (`KR-153`). Sürüm 1.0 UAT'deki `v0.2.0-89-g6dbe9d5`'i (`6dbe9d5`) kapsıyordu (§5.1)
**Dayanak:** SYG-PERS §2.3 ve SYG-KMLK §2.3 dış arayüzler; ADR-0003 (LOGO), ADR-0012 (bildirim), ADR-0020 (kişisel veri şifreleme), ADR-0021 (T1 veri modeli), `KR-093` (HTTPS ve ters vekil)
**Tarih:** 2026-11-15 · **Son güncelleme:** 2026-12-10 (2.0) · **Hazırlayan:** Bilgi İşlem · **Kaynak:** T1 kabul hazırlığı (#388, #397); 2.0: T1 modül sonu denetimi Ek C C-01 (#488)

> Bu rapor, T1'in T3 üzerine eklediği arayüzlerin ve T3 ile birlikte çalışmanın **nasıl,
> ne zaman ve hangi sonuçla** sınandığını toplar. Entegrasyon yaklaşımı:
> `TEC.8-entegrasyon/YAKLASIM.md`. T3'ün arayüzleri:
> [`2026-10-05-t3-entegrasyon-raporu.md`](2026-10-05-t3-entegrasyon-raporu.md).
>
> **Kabul edilen sürüm:** Rapor, TEC.8 YAKLAŞIM §3.5'e göre modülün kabul edilen sürümünü
> (`v0.3.0`) kapsar. 1.0 `6dbe9d5`'te kalmıştı; "`v0.3.0-rc.1` için güncellenir (#399)" sözü
> yerine gelmedi (T1 modül sonu denetimi C-01). `6dbe9d5` → `42d62bf` arasındaki değişiklikler
> §2.8'de.

---

## 1. Özet

| Arayüz | T1'in getirdiği | CI'da sınama | UAT'de canlı sınama | Durum (10.12.2026, `42d62bf`) |
|---|---|---|---|---|
| LOGO veritabanı (okuma) | 6 tablo daha (altıncısı `LH_001_ASSIGN`, #425); fotoğraf özeti; şifreli kan grubu | ✅ Yazma reddi, okunan alan listesi (ücret sütunu yok), şema | ✅ 18.11'den beri 15 dk'da bir: 2.099 çalışma | `/health/sync`: **Healthy** |
| Kurum SMTP | İki yeni e-posta: "İK'ya bildir" ve senkronizasyon uyarısı; kesintide erteleme (#422) | ✅ Gerçek SMTP konuşması (Mailpit) | ✅ Sağlık ucu; 20.11 kesintisinde uyarı e-postası gitti | email: **Healthy**; sertifika bitişi **27.03.2027** |
| NetGSM (SMS) | Değişmedi | ✅ (T3) | ✅ Sağlık ucu | sms: **Healthy** |
| Tarayıcı ↔ nginx ↔ API | 42 yeni API işlemi; fotoğraf, Excel ve PDF yanıtları | ✅ Sözleşme, entegrasyon, 15 uçtan uca senaryo | ✅ Dağıtım ve doğrulama komutu (A6) | `/health/ready`: **Healthy**; TLS bitişi **01.03.2027**; yenileme kancası yapılandırmada (A-17) |
| API ↔ PostgreSQL | 23 migration (15 → 38); kısıtlı çalışma rolü | ✅ Gerçek PostgreSQL 17, şema betiği iki kez | ✅ Kurulumda şema betiği ve rol | **Healthy**; 38/38 migration depoyla aynı |
| T1 ↔ T3 (giriş, yetki, oturum) | 20 izin; yetki kapsamı; oturum | ✅ Entegrasyon, mimari ve uçtan uca | ✅ İK rolü UAT'de atandı (#383); kabul oturumu (08.12) | Giriş ve yetki kabul oturumunda kullanıldı |
| Uygulama ↔ sır dosyası (veri anahtarı, izin listesi) | `PersonalDataProtection:Keys` (kan grubu şifresi); İK adresinin izin listesi denetimi (#423) | ✅ Anahtarsız uygulama açılmaz; örnek dosyalar compose ile birebir | ✅ Kurulumda; doğrulama komutu izin listesini dosyayla karşılaştırır (#490) | `correction-notice-recipient`: **Healthy**; izin listesi 37 alıcı, dosyayla aynı |

**Sonuç:** T1'in eklediği ya da değiştirdiği yedi arayüzün yedisi CI'da ve UAT'de sınandı.
Kabul edilen sürümde (10.12.2026) hepsi sağlıklıdır. T1 sırasında **10 entegrasyon anomalisi**
bulundu (A-8…A-17, §3). Biri açıktır: çalışan izin listesinin sağlık ucunda görünmesi (A-16,
#477); ayrışmayı bugün doğrulama komutu yakalıyor. On anomalinin sekizi ortam ve veri
koşuluydu; testlerdeki sentetik veri ve yapılandırma bunları içermiyordu.

> **Durum sütununun kaynağı:** 10.12.2026'da UAT'de salt okuma denetimi:
> `docker/verify-uat.sh` (kayıt yazmadan; sağlık uçları, `revision` etiketi, migration,
> portlar, sır dizini, günlük, izin listesi, sertifika, disk), SMTP sertifikası ve
> veritabanından yalnızca sayılar. 1.0'ın kaynağı 15.11.2026 denetimiydi (§5.1).

---

## 2. Arayüzler

### 2.1 LOGO veritabanı (salt okuma)

| | |
|---|---|
| **Kısıt** | Yazma, güncelleme ve silme kesinlikle yapılmaz (`KR-003`, `KR-004`; SYG-PERS-002). T1 sorguları T3'ün salt okunur bağlamından ve `ILogoPersonnelSource`'tan geçer; LOGO ad alanı ve SQL Server sağlayıcısı yalnızca LOGO altyapısında kullanılabilir (mimari testi). |
| **T1'in getirdiği** | Altı tablo daha: `LH_001_FAMILY`, `LH_001_PERIDINF`, `LH_001_TYPEDEF`, `L_CAPIDIV`, `L_CAPIDEPT` ve `LH_001_ASSIGN` (SYG-PERS-011). `LH_001_ASSIGN` görevlendirme geçmişidir; 16.11.2026'daki değişiklik talebiyle eklendi (#425, `KR-147`). Tarihçe bu tabloyu yansıtır (SYG-PERS-018, #432). Tablodan yalnızca tarih, firma, şube, birim ve ünvan okunur; **ücret sütunları okunmaz**. Fotoğraf her çalışmada yalnızca özetle karşılaştırılır; değişen fotoğraf okunur (SYG-PERS-013, 014; ADR-0021 §5). Kan grubu yalnızca `Logo:SyncSpecialCategoryData` açıkken okunur ve şifreli saklanır (SYG-PERS-005, `KR-125`). Din ve sağlık tabloları okunmaz (SYG-PERS-004). |
| **CI'da sınama** | `LogoReadOnlyAccessTests` (gerçek SQL Server'da yazma reddi; T1 tablolarıyla, `LH_001_ASSIGN` dahil). `LogoFieldScopeTests` (okunan alan listesi; din ve sağlık yok; `Assignment_history_never_reads_a_wage_column`). `AssignmentMirrorTests`, `AssignmentPeriodsTests`, `EmploymentHistoryApiTests`. `PersonnelDetailsSynchronizerTests`, `PersonnelPhotoSynchronizerTests`, `PersonnelSyncStoreTests`. Şema denetimi her çalışmadan önce: beklenen kolon yoksa çalışma başlamaz (SYG-PERS-011). |
| **UAT'de sınama** | `v0.3.0-rc.1` 18.11.2026 19:05 UTC'de kuruldu; ilk zamanlanmış çalışma 19:19'da. 10.12.2026'ya kadar 2.099 çalışma: 2.088'i "uyarılarla tamamlandı" (ortalama 1,25 sn, en uzun 4,73 sn), 11'i başarısız. Başarısızların hepsi 20.11.2026'da ve nedeni `SourceUnavailable` (LOGO'ya ulaşılamadı, 15 sn zaman aşımı). Bu kesintide uyarı e-postası bir kez gönderildi (`250`); aynı sorun kuralı sonraki hatalarda yeni e-posta üretmedi (SYG-PERS-012, §2.2). Uyarılar LOGO veri kalitesidir (SYG-PERS-070). Görevlendirme dönemi 2.295. 1.0'daki ölçüm (`6dbe9d5`, 533 çalışma, ortalama 1,07 sn) §5.1'de. Sunucu 09.12.2026'da yeniden başlatıldı; kapsayıcılar kendiliğinden kalktı (dağıtım kaydı). |
| **Bugün** | `/health/sync`: **Healthy**. Kişi 1.385, istihdam 1.568 (aktif 594). |
| **Anomali** | A-9 (§3) |

### 2.2 Kurum SMTP sunucusu (e-posta)

| | |
|---|---|
| **Kısıt** | `mail.duzen.com.tr:587`, STARTTLS; sertifika doğrulanır (runbook §10.5). E-postalarda kişisel veri yoktur. |
| **T1'in getirdiği** | "İK'ya bildir" e-postası: konu sabit, gövdede yalnızca talebe bağlantı (SYG-PERS-047). Senkronizasyon uyarısı e-postası: şema sapması veya başarısız çalışmada, parametredeki roldeki kullanıcılara (SYG-PERS-012, #344). İkisi de T3'ün bildirim altyapısından gider. İşlemsel olmayan bu iletiler hızlı denemeler tükenince 1, 5 ve 15 dakika sonra yeniden kuyruğa alınır (#422 → PR #426). |
| **CI'da sınama** | `SmtpEmailSenderTests` (Mailpit ile gerçek SMTP). `CorrectionsApiTests` ve `PersonnelSyncAlertsTests` e-postanın içeriğinde kişisel veri olmadığını sınar. Erteleme: ağ üç turda düzelmezse ileti başarısız kaydedilir, düzelirse gönderilir (#426). |
| **UAT'de sınama** | `/health/notifications` email **Healthy** (SMTP oturumu; ileti göndermez). 18.11'den beri UAT'de: "İK'ya bildir" 3 e-posta, senkronizasyon uyarısı 1 e-posta; hepsi `250`. |
| **Bugün** | Sertifika bitişi **27.03.2027 23:59:59 GMT**. Sonraki yenileme R-20'de izleniyor. |
| **Belge düzeltmesi** | SYG-PERS §2.3 SMTP satırı "yalnızca İK'ya bildir e-postası" diyordu; #344'ten sonra senkronizasyon uyarısı da e-postayla gidiyor. Satır 1.0 ile düzeltildi (SYG-PERS 0.29). |
| **Anomali** | A-14 (§3) |

### 2.3 NetGSM (SMS)

T1 SMS göndermez; arayüz değişmedi. `/health/notifications` sms **Healthy**. Teslim durumu
sorgusu T3'ten açık iş olarak R-14'te izleniyor.

### 2.4 Tarayıcı ↔ nginx ↔ API

| | |
|---|---|
| **Kısıt** | Yalnızca HTTPS (`KR-093`). API ve veritabanı dışarıya kapalı. |
| **T1'in getirdiği** | 42 yeni API işlemi (`v0.2.0`'da 35, `v0.3.0`'da 77): 1.0'daki 40'a ek olarak sicil sırası (`PUT`/`DELETE …/employment-order`, #424). Fotoğraf ucu ETag ve `Cache-Control: private` taşır (SYG-PERS-041). Dışa aktarma Excel ve PDF döndürür (SYG-PERS-032; PDF ADR-0023). |
| **CI'da sınama** | OpenAPI sözleşmesi ve üretilen ön yüz tipleri her PR'da (A12, A18). Uç başına entegrasyon testleri (`v0.3.0`'da 471). Her uç noktanın var olan bir gereksinimi andığı: `RequirementBackwardScopeTests` (#395). 15 personel senaryosu web imajının nginx'i üzerinden gerçek API ile; senaryo 15 telefonda 360 px. |
| **UAT'de sınama** | 18.11.2026 kurulumunda betiğin öz denetimleri geçti (dağıtım kaydı A6). #490'dan beri aynı denetim kurulumdan bağımsız da çalışır (`docker/verify-uat.sh`); yeniden başlatma (09.12) ve yenileme kancası eklenmesi (10.12) bununla kayda geçti. Komut sunulan sertifikanın parmak izini canlı sertifikayla ve yenileme yapılandırmasındaki kancayı da denetler. |
| **Bugün** | `/health/ready` **Healthy**. Web ve API kapsayıcılarının `revision` etiketi `42d62bf`. Dışarıya açık portlar yalnızca 22, 80, 443. TLS sertifikası 01.12.2026'da yenilendi, bitiş **01.03.2027**; sonraki yenileme penceresi 30.01.2027. |
| **Anomali** | A-10, A-17 (§3) |

### 2.5 API ↔ PostgreSQL

| | |
|---|---|
| **T1'in getirdiği** | 23 migration (`v0.2.0`'da 15, `v0.3.0`'da 38; sonuncusu `20261117160540_T1AssignmentMirror`). 1.0'dan sonra üçü eklendi: `T1EmploymentRank`, `T1AssignmentSource`, `T1AssignmentMirror` (#424, #425, #432). Tarih aralığı çakışmasını veritabanı kısıtıyla zorlama (`EXCLUDE USING gist`, SYG-PERS-019). Uygulama, tablo sahibi olmayan kısıtlı rolle bağlanır (`hrms_app`; #244, `KR-118`). |
| **CI'da sınama** | 471 entegrasyon testi gerçek PostgreSQL 17 ile. `IdempotentSchemaScriptTests`, dağıtımın şema betiğini iki kez uygular. Uçtan uca yığın da kısıtlı rolle çalışır. |
| **UAT'de sınama** | Kurulumda şema betiği ve rol betiği uygulandı. 10.12.2026'da UAT'nin migration geçmişi depodakiyle aynı: 38/38. |
| **Anomali** | A-8 (§3) |

### 2.6 T1 ↔ T3 (giriş, yetki, oturum)

| | |
|---|---|
| **Bağlantı** | T1 ekranları T3'ün oturumunu kullanır; T1'in 20 izni T3'ün eylem yetkisi altyapısına (ADR-0007) eklendi (SYG-PERS-055). Yetki kapsamı veri katmanında uygulanır; kapsam dışı kişi `404` alır (SYG-PERS-051). Senkronizasyon, T3'ün hesap yaşam döngüsünü (istihdam bitince hesap kapanır) T1 adımlarından önce tamamlar (SYG-PERS-013). |
| **CI'da sınama** | `AccessControlApiTests`; uç başına yetki testleri; `RequirementBackwardScopeTests` (her izin onaylı bir SYG'de). Uçtan uca senaryo 2 (rolü olmayan personel listeyi göremez) ve 13 (TCKN ve geçiş kuralı). 7 kimlik senaryosu T1'in yanında da geçiyor. |
| **UAT'de sınama** | Rol yönetimi ekranı T4'te geleceği için İK rolü UAT'de betikle, denetim izine yazılarak atandı (`uat-ik-rolu-ata.sh`, #383). 15.11'de kan grubunu görme iznini taşıyan iki rolde 5 aktif hesap vardı (doğrulama raporu §4.4). T1 kabul oturumu (08.12.2026) İK kullanıcılarının girişi ve yetkileriyle yapıldı (`KR-153`). |
| **Oturum** | T1 süresince giriş akışı değişmedi; giriş performansı T3'te ölçüldü (SYG-KMLK-077). |

### 2.7 Uygulama ↔ sır dosyası (veri anahtarı, izin listesi)

| | |
|---|---|
| **T1'in getirdiği** | Kan grubu, uygulamanın anahtarıyla AES-256-GCM ile şifrelenir. Anahtar veritabanında değil sır dosyasındadır (`PersonalDataProtection:Keys`; ADR-0020, BK-12). Anahtar yoksa veya biçimi geçersizse uygulama açılmaz (SYG-PERS-061). Anahtar değiştirilince yeniden şifreleme işi yalnızca Sistem Yöneticisiyle çalışır (SYG-PERS-062, `KR-138`). İleti izin listesi de bu dosyadadır; `/health/notifications`, `PRM-PRS-02`'deki İK adresi çalışan uygulamanın izin listesinde değilse `Degraded` döner (`correction-notice-recipient`, #423 → PR #426; adres yanıta yazılmaz). |
| **CI'da sınama** | `PersonalDataKeyStartupTests`, `PersonalDataProtectorTests`, `PersonalDataEncryptionApiTests`. Uçtan uca yığın anahtarı her kurulumda rastgele üretir. `env-example-check.mjs` (#391) compose'un kullandığı her değişkenin örnek ortam dosyasında olduğunu denetler. |
| **UAT'de sınama** | Kurulumda uygulama anahtarla açıldı; kan grubu şifreli okundu ve saklandı (153 kişi, performans raporu §2). Doğrulama komutu çalışan izin listesini ortam dosyasıyla normalleştirip karşılaştırır (#490); 10.12.2026'da 37 alıcı, aynı. |
| **Anomali** | A-12, A-13, A-15, A-16 (§3) |

### 2.8 `6dbe9d5` → `42d62bf` (1.0'dan kabul edilen sürüme)

81 `src` dosyası değişti (10 commit). Entegrasyonu etkileyenler:

| Değişiklik | Arayüz | Kayıt |
|---|---|---|
| Altıncı LOGO tablosu `LH_001_ASSIGN`; tarihçe işe girişten, öncesi LOGO görevlendirme geçmişinden, sonra tamamen LOGO geçmişinden | LOGO, PostgreSQL | #425 → PR #429; #432 → PR #433 |
| Çok sicilli kişide sicil sırası elle verilir: iki yeni API işlemi ve `T1EmploymentRank` migration'ı | Tarayıcı ↔ API, PostgreSQL | #424 → PR #427 |
| Uyarı ve "İK'ya bildir" e-postası kesintide ertelenir; İK adresi izin listesi denetimi | SMTP, sır dosyası | #422, #423 → PR #426 |
| Kabul adayı `v0.3.0-rc.1` etiketten kuruldu; canlı geri dönüş provası | Tümü | #399 |

Kalan değişiklikler arayüz dışıdır (ekran düzeltmeleri ve testler; T1 doğrulama raporu §1.2).

---

## 3. Anomaliler

T3'ün A-1…A-7 numaralandırması sürdürülür. A-14…A-17 1.0'dan sonra bulundu.

| # | Arayüz | Tarih | Anomali | Bulunduğu yer | Düzeltme |
|---|---|---|---|---|---|
| A-8 | PostgreSQL | 01.11 | Veritabanı yerel ayarı `tr_TR`: SQL'deki `lower('I')` noktasız `ı` üretiyor, uygulama `i` üretiyordu. Arama anahtarlarının ≈%69'u etkilendi | Yerel deneme, gerçek veri | #306 → PR #308 |
| A-9 | LOGO | 02.11 | LOGO'daki 100 JPEG'de bayat EXIF yön etiketi vardı. Pikseller zaten dikti; LOGO etiketi yok sayıyor, HRMS uyguluyordu. 90 fotoğraf yatık görünüyordu | Yerel deneme, gerçek veri | #315 → PR #316 |
| A-10 | Tarayıcı ↔ API (dağıtım kimliği) | 21.10 | UAT'ye `main`'in atası olmayan bir dal commit'i kuruldu (`e488898`; kodu birleşen `f312510` ile aynı). Betik dağıtılan commit'in `main`'de olduğunu denetlemiyordu | T1 geliştirme sonu denetimi YB-04 | #391 → PR #407 (`main` ata denetimi) |
| A-11 | Konteyner (uçtan uca yığın) | 03.11 | Yeni zorunlu `E2E_PERSONAL_DATA_KEY` kurulum betiğine eklendi, kapatma betiğine eklenmedi; yığın kapanmıyordu | Yerel test aracı | #319 → PR #320 |
| A-12 | Sır dosyası | 12.11 | İki zorunlu değişken (`HRMS_APP_DB_*`, `PERSONAL_DATA_KEY_K1..K3`) örnek ortam dosyalarında yoktu; örnekten kurulan ortam açılmazdı | T1 konfigürasyon denetimi D-07 | #391 → PR #407 (CI denetimi) |
| A-13 | Konteyner (sentetik yığın) | 12.11 | 10.11 yük ölçümünden sonra PostgreSQL'in anonim birimi UAT sunucusunda kaldı (`down` `-v` olmadan) | T1 denetimi A-05 | Birim silindi; #391 (`down -v` kuralı CI'da). Yük betikleri `down -v` ile kapanır (#397) |
| A-14 | SMTP | 15.11 | LOGO'ya ulaşılamayan kısa ağ kesintisi SMTP'yi de etkiledi; senkronizasyon uyarısı e-postası 12 saniyelik yeniden deneme içinde gidemedi ve `Failed / network` kaldı | Yerel ortam, gerçek kesinti | #422 → PR #426 (1, 5, 15 dk erteleme). 20.11 UAT kesintisinde e-posta gitti (§2.1) |
| A-15 | Sır dosyası (izin listesi) | 15.11 | İzin listesi ortam dosyasında güncellendi, kapsayıcı yeniden oluşturulmadı; "İK'ya bildir" e-postası `Suppressed / AllowList` kaldı | Bilgi İşlem provası | #423 → PR #426 (sağlık ucu İK adresini denetler); runbook §5, §10.2 `up -d` |
| A-16 | Sır dosyası (izin listesi) | 07.12 | A-15 tekrarladı: dosyaya 4 e-posta ve 4 telefon eklendi, API `docker restart` ile başlatıldı; çalışan liste 29 alıcıda kaldı. Sağlık ucu yalnızca İK adresini denetlediği için `Healthy` döndü | Kabul hazırlığı, elle karşılaştırma (#475) | Kapsayıcı `up -d` ile yeniden oluşturuldu (37 alıcı). Doğrulama komutu listeyi karşılaştırır (#490 → PR #503). Sağlık ucunda özet: **açık** (#477) |
| A-17 | Tarayıcı ↔ nginx (TLS) | 01.12 | Sertifika yenilendi ama nginx'e kopyalanmadı: `certbot certonly` komutunda `--deploy-hook` yoktu ve yapılandırmadaki kancayı sildi; nginx 16.12'de bitecek eski sertifikayı sunmaya devam etti | Yenileme sonrası elle denetim; 09.12 konfigürasyon denetimi (kanca yapılandırmada hâlâ yok) | Kanca elle çalıştırıldı (01.12). Komut düzeltildi, CI bayrağı denetler (#386, A21 (12)). Yapılandırmaya `renew_hook` eklendi ve doğrulama komutu denetler (10.12, #490) |

- **Nerede bulundu:** İkisi yerel denemede (gerçek veri), biri yerel ortamda gerçek kesintide, üçü denetimde, biri yerel test aracında, ikisi kabul hazırlığında, biri yenileme sonrası denetimde. Hiçbiri CI'da bulunmadı.
- **Ortak neden:** Sekizi ortam ve veri koşuludur (A-8, A-9 gerçek veri; A-10, A-12, A-13, A-15, A-16, A-17 ortam). T3'teki ders (UAT anomalilerinin üçü de ortam yapılandırmasıydı) T1'de de geçerli. A-15, A-16 ve A-17 **sunucuda elle yapılan işlemden** doğdu ve günler sonra fark edildi.
- **Önlemler artık otomatik:** `main` ata denetimi (`deploy-uat.sh`), örnek ortam dosyası ↔ compose ve `down -v` denetimi (`env-example-check.mjs`), ekran değişikliğinde yerel deneme (`KR-145`), `certbot certonly` komutunda kanca (A21 (12)) ve her elle işlemden sonra doğrulama komutu (`verify-uat.sh`, runbook §4.1, `KR-155`).
- **Gerçek veriye dayanan anomaliler** (A-8, A-9) ancak gerçek veriyle denemede bulunabilirdi. `KR-145` bu denemeyi onaydan önceye aldı.

---

## 4. Uçtan uca senaryolar

CI'da her PR'da, web (nginx) + API + PostgreSQL + Mailpit atılabilir yığında, gerçek
tarayıcıyla (Playwright). Kabul adayı `42d62bf`'de 22/22 geçti (15 personel, 7 kimlik; T1
doğrulama raporu §1.2).

| # | Senaryo | SYG |
|---|---|---|
| 1 | Liste kart ızgarasıyla açılır, arar ve tabloya geçer | 023, 030 |
| 2 | Rolü olmayan personel listeyi görmez; adresi yazsa da profiline gider | (#311) |
| 3 | "İK'ya bildir": personel bildirir, İK talebi kapatır | 045, 048 |
| 4 | Dışa aktarma: süzgece uyan liste Excel ve PDF | 032 |
| 5 | Veri kalitesi: uyarılar türle süzülür, rapor Excel | 070, 071 |
| 6 | Senkronizasyon çalışmaları sonuçlarıyla görünür | 008, 009 |
| 7 | Acil durum kişisi: yönetici girer, personel görür ama değiştiremez | 043 |
| 8 | Referans veri: yakınlık ekler, pasife alır, yeniden aktif eder | 072 |
| 9 | Görev girişi: işe girişten önceki tarih reddedilir | 042 |
| 10 | Profilim: giriş izni olan yönetici kendine acil durum kişisi ekler | `KR-137`, #357 |
| 11 | Evlilik bilgisi: personel kendi profilinde görmez | 036 |
| 12 | Denetim kayıtları türe göre süzülür, ayrıntı açılır | 069 |
| 13 | TCKN ve geçiş kuralı | PG-PERS-31, 35 |
| 14 | Kalan süzgeçler: fotoğrafı olanlar | 024 |
| 15 | Telefon: 360 px'te kaymadan, 44 px hedeflerle | 073 |

**Kapsamda olmayan:** LOGO ve NetGSM uçtan uca yığında yoktur. Yığın HTTPS'siz çalışır
(TEC.8 YAKLAŞIM §9 madde 3). Bu arayüzler yalnızca UAT'de canlı sınanır (§2).

---

## 5. Entegre edilen yapı

| | |
|---|---|
| Sürüm | `v0.3.0` — commit `42d62bf` (açıklamalı Git etiketi; `v0.3.0-rc.1` ile aynı commit, `KR-097`, `KR-153`) |
| İmajlar | `dsg-hrms-api` ve `dsg-hrms-web`; etiketler `v0.3.0-rc.1` ve `uat`; commit OCI `revision` etiketinde. Sunucuda `v0.3.0` adlı imaj etiketi yoktur: kabul, kurulu adayın commit'ini onayladı ve yeniden dağıtım yapılmadı |
| Dağıtım | 18.11.2026 19:05 UTC (canlı geri dönüş provasından sonra etiketten yeniden kurulum), `deploy-uat.sh`; sunucuda `VERSION` = `v0.3.0-rc.1` |
| CI kanıtı | Çalışma 44327567402; `TEC.9-dogrulama/kayitlar/2026-11-18-v0.3.0-rc.1-ci-kanit-ozeti.md` |

### 5.1 Önceki sürüm (1.0)

1.0 `v0.2.0-89-g6dbe9d5`'i (`6dbe9d5`; etiketsiz ölçüm kurulumu, 09.11.2026 21:26 UTC)
kaydediyordu. O yapıda: 35 migration, 75 API işlemi, 15.11.2026'ya kadar 533 zamanlanmış
çalışma (ortalama 1,07 sn, en uzun 4,34 sn), TLS bitişi 16.12.2026, A-8…A-13. `main` @
`18b7611` ile üretim kodu aynıydı. 2.0, kabul edilen yapıya göre güncellendi; aradaki
değişiklikler §2.8'dedir.

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-11-15 | 1.0 | İlk sürüm: T1'in yedi arayüzü, A-8…A-13, uçtan uca senaryolar; UAT'de `6dbe9d5` (#397) | Bilgi İşlem |
| 2026-12-10 | 2.0 | Kabul edilen sürüm `v0.3.0` (`42d62bf`): §1 ve §2 10.12.2026 UAT denetimiyle; altıncı LOGO tablosu `LH_001_ASSIGN`; A-14…A-17; yeni §2.8 ve §5.1 (T1 modül sonu denetimi C-01, #488) | Bilgi İşlem |
