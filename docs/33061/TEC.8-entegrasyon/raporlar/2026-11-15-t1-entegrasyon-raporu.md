# T1 Personel Yönetimi — Entegrasyon Raporu

**Belge kimliği:** TEC.8-RPR-2026-11-15-T1
**Süreç:** TEC.8 — Entegrasyon (`TEC.8.BP2`, `BP3`)
**Entegre edilen yapı:** UAT'de `v0.2.0-89-g6dbe9d5` (commit `6dbe9d5`), 09.11.2026 21:26 UTC'den beri (`TEC.10-gecis/kayitlar/uat-dagitim-kaydi.md`). `main` @ `18b7611` ile üretim kodu aynıdır (T1 doğrulama raporu §1.2)
**Dayanak:** SYG-PERS §2.3 ve SYG-KMLK §2.3 dış arayüzler; ADR-0003 (LOGO), ADR-0012 (bildirim), ADR-0020 (kişisel veri şifreleme), ADR-0021 (T1 veri modeli), `KR-093` (HTTPS ve ters vekil)
**Tarih:** 2026-11-15 · **Son güncelleme:** 2026-11-15 · **Hazırlayan:** Bilgi İşlem · **Kaynak:** T1 kabul hazırlığı (#388, #397)

> Bu rapor, T1'in T3 üzerine eklediği arayüzlerin ve T3 ile birlikte çalışmanın **nasıl,
> ne zaman ve hangi sonuçla** sınandığını toplar. Entegrasyon yaklaşımı:
> `TEC.8-entegrasyon/YAKLASIM.md`. T3'ün arayüzleri:
> [`2026-10-05-t3-entegrasyon-raporu.md`](2026-10-05-t3-entegrasyon-raporu.md).
>
> **Kabul edilen sürüm:** TEC.8 YAKLAŞIM §3.5'e göre rapor modülün kabul edilen sürümünü
> kapsar. `v0.3.0-rc.1` kurulup kabul edildiğinde §1 durum sütunu ve §5 o yapı için
> güncellenir (#399).

---

## 1. Özet

| Arayüz | T1'in getirdiği | CI'da sınama | UAT'de canlı sınama | Durum (15.11.2026, `6dbe9d5`) |
|---|---|---|---|---|
| LOGO veritabanı (okuma) | 5 tablo daha; fotoğraf özeti; şifreli kan grubu | ✅ Yazma reddi, okunan alan listesi, şema | ✅ 09.11'den beri 15 dk'da bir | `/health/sync`: **Healthy** |
| Kurum SMTP | İki yeni e-posta: "İK'ya bildir" ve senkronizasyon uyarısı | ✅ Gerçek SMTP konuşması (Mailpit) | ✅ Sağlık ucu | email: **Healthy**; sertifika bitişi **27.03.2027**, doğrulama `0 (ok)` |
| NetGSM (SMS) | Değişmedi | ✅ (T3) | ✅ Sağlık ucu | sms: **Healthy** |
| Tarayıcı ↔ nginx ↔ API | 40 yeni API işlemi; fotoğraf, Excel ve PDF yanıtları | ✅ Sözleşme, entegrasyon, 15 uçtan uca senaryo | ✅ Dağıtım öz denetimi | `/health/ready`: **Healthy**; TLS bitişi **16.12.2026** (yenileme 01.12, #386) |
| API ↔ PostgreSQL | 20 migration (15 → 35); kısıtlı çalışma rolü | ✅ Gerçek PostgreSQL 17, şema betiği iki kez | ✅ Kurulumda şema betiği ve rol | **Healthy**; 35/35 migration depoyla aynı |
| T1 ↔ T3 (giriş, yetki, oturum) | 20 izin; yetki kapsamı; oturum | ✅ Entegrasyon, mimari ve uçtan uca | ✅ İK rolü UAT'de atandı (#383) | 2 rol, izni taşıyan 5 aktif hesap |
| Uygulama ↔ sır dosyası (veri anahtarı) | `PersonalDataProtection:Keys` (kan grubu şifresi) | ✅ Anahtarsız uygulama açılmaz | ✅ Kurulumda | Örnek dosyalar compose ile birebir (CI, #391) |

**Sonuç:** T1'in eklediği ya da değiştirdiği yedi arayüzün yedisi CI'da ve UAT'de sınandı.
15.11.2026'da hepsi sağlıklıydı. T1 sırasında **6 entegrasyon anomalisi** bulundu (A-8…A-13)
ve hepsi kapandı (§3). Altısının beşi ortam ve veri koşuluydu; testlerdeki sentetik veri ve
yapılandırma bunları içermiyordu. Açık kalan tek iş UAT TLS sertifikasının yenilenmesidir
(01.12.2026, #386).

> **Durum sütununun kaynağı:** 15.11.2026 09:50–10:30 UTC'de UAT'de yapılan salt okuma
> denetimi: sağlık uçları, çalışan kapsayıcıların `revision` etiketi, migration geçmişi,
> dinlenen portlar, SMTP ve TLS sertifikaları; veritabanından yalnızca sayılar.

---

## 2. Arayüzler

### 2.1 LOGO veritabanı (salt okuma)

| | |
|---|---|
| **Kısıt** | Yazma, güncelleme ve silme kesinlikle yapılmaz (`KR-003`, `KR-004`; SYG-PERS-002). T1 sorguları T3'ün salt okunur bağlamından ve `ILogoPersonnelSource`'tan geçer; LOGO ad alanı ve SQL Server sağlayıcısı yalnızca LOGO altyapısında kullanılabilir (mimari testi). |
| **T1'in getirdiği** | Beş tablo daha: `LH_001_FAMILY`, `LH_001_PERIDINF`, `LH_001_TYPEDEF`, `L_CAPIDIV`, `L_CAPIDEPT` (SYG-PERS-011). Fotoğraf her çalışmada yalnızca özetle karşılaştırılır; değişen fotoğraf okunur (SYG-PERS-013, 014; ADR-0021 §5). Kan grubu yalnızca `Logo:SyncSpecialCategoryData` açıkken okunur ve şifreli saklanır (SYG-PERS-005, `KR-125`). Din ve sağlık tabloları okunmaz (SYG-PERS-004). |
| **CI'da sınama** | `LogoReadOnlyAccessTests` (gerçek SQL Server'da yazma reddi; T1 tablolarıyla). `LogoFieldScopeTests` (okunan alan listesi; din ve sağlık yok). `PersonnelDetailsSynchronizerTests`, `PersonnelPhotoSynchronizerTests`, `PersonnelSyncStoreTests`. Şema denetimi her çalışmadan önce: beklenen kolon yoksa çalışma başlamaz (SYG-PERS-011). |
| **UAT'de sınama** | 09.11.2026 21:26 UTC kurulumunda ilk T1 çalışması bütün fotoğrafları bir kez okudu (40,4 sn). Sonraki 533 zamanlanmış çalışmanın hepsi "uyarılarla tamamlandı": ortalama 1,07 sn, en uzun 4,34 sn. Uyarılar LOGO veri kalitesidir ve veri kalitesi raporunda listelenir (SYG-PERS-070). Fotoğraf özeti sorgusu LOGO'da 0,36 sn (KPÖ-PERS-4). Sunucu 13.11.2026 20:39 UTC'de yeniden başladı; kapsayıcılar kendiliğinden kalktı ve zamanlanmış çalışmalar sürdü. |
| **Bugün** | `/health/sync`: **Healthy**. Kişi 1.380, istihdam 1.558 (aktif 589). |
| **Anomali** | A-9 (§3) |

### 2.2 Kurum SMTP sunucusu (e-posta)

| | |
|---|---|
| **Kısıt** | `mail.duzen.com.tr:587`, STARTTLS; sertifika doğrulanır (runbook §10.5). E-postalarda kişisel veri yoktur. |
| **T1'in getirdiği** | "İK'ya bildir" e-postası: konu sabit, gövdede yalnızca talebe bağlantı (SYG-PERS-047). Senkronizasyon uyarısı e-postası: şema sapması veya başarısız çalışmada, parametredeki roldeki kullanıcılara (SYG-PERS-012, #344). İkisi de T3'ün bildirim altyapısından gider. |
| **CI'da sınama** | `SmtpEmailSenderTests` (Mailpit ile gerçek SMTP). `CorrectionsApiTests` ve `PersonnelSyncAlertsTests` e-postanın içeriğinde kişisel veri olmadığını sınar. |
| **UAT'de sınama** | `/health/notifications` email **Healthy** (SMTP oturumu; ileti göndermez). |
| **Bugün** | Sertifika `CN=mail.duzen.com.tr` (Sectigo), bitiş **27.03.2027 23:59:59 GMT**, doğrulama `0 (ok)`. Sonraki yenileme R-20'de izleniyor. |
| **Belge düzeltmesi** | SYG-PERS §2.3 SMTP satırı "yalnızca İK'ya bildir e-postası" diyordu; #344'ten sonra senkronizasyon uyarısı da e-postayla gidiyor. Satır bu raporla düzeltildi (SYG-PERS 0.29). |

### 2.3 NetGSM (SMS)

T1 SMS göndermez; arayüz değişmedi. `/health/notifications` sms **Healthy**. Teslim durumu
sorgusu T3'ten açık iş olarak R-14'te izleniyor.

### 2.4 Tarayıcı ↔ nginx ↔ API

| | |
|---|---|
| **Kısıt** | Yalnızca HTTPS (`KR-093`). API ve veritabanı dışarıya kapalı. |
| **T1'in getirdiği** | 40 yeni API işlemi (`v0.2.0`'da 35, bugün 75): personel 31, referans veri 5, bildirim 3, denetim kayıtları 1. Fotoğraf ucu ETag ve `Cache-Control: private` taşır (SYG-PERS-041). Dışa aktarma Excel ve PDF döndürür (SYG-PERS-032; PDF ADR-0023). |
| **CI'da sınama** | OpenAPI sözleşmesi ve üretilen ön yüz tipleri her PR'da (A12, A18). Uç başına entegrasyon testleri. Her uç noktanın var olan bir gereksinimi andığı: `RequirementBackwardScopeTests` (#395). 15 personel senaryosu web imajının nginx'i üzerinden gerçek API ile; senaryo 15 telefonda 360 px. |
| **UAT'de sınama** | 09.11.2026 kurulumunda betiğin öz denetimleri geçti: web `200`, `/health/ready` sağlıklı, API dışarı kapalı, çalışan imajlar dağıtılan commit'ten. #391'den beri betik bunlara `/health/sync` ve `/health/notifications`'ı da ekler ve sonucu dağıtım kaydının A6 sütununa yazar (TEC.8 YAKLAŞIM §9 madde 1 kapandı). |
| **Bugün** | `/health/ready` **Healthy**. Web ve API kapsayıcılarının `revision` etiketi `6dbe9d5`. Dışarıya açık portlar yalnızca 22, 80, 443; API (`5299`) ve PostgreSQL (`5434`) yalnızca `127.0.0.1`'de. TLS sertifikası bitişi 16.12.2026; yenileme 01.12.2026 (#386, `KR-139` (6)). |
| **Anomali** | A-10 (§3) |

### 2.5 API ↔ PostgreSQL

| | |
|---|---|
| **T1'in getirdiği** | 20 migration (`v0.2.0`'da 15, bugün 35; sonuncusu `20261108164933_SystemEncryptionPermission`). Tarih aralığı çakışmasını veritabanı kısıtıyla zorlama (`EXCLUDE USING gist`, SYG-PERS-019). Uygulama, tablo sahibi olmayan kısıtlı rolle bağlanır (`hrms_app`; #244, `KR-118`). |
| **CI'da sınama** | 449 entegrasyon testi gerçek PostgreSQL 17 ile. `IdempotentSchemaScriptTests`, dağıtımın şema betiğini iki kez uygular. Uçtan uca yığın da kısıtlı rolle çalışır. |
| **UAT'de sınama** | Kurulumda şema betiği ve rol betiği uygulandı. 15.11.2026'da UAT'nin migration geçmişi depodakiyle aynı: 35/35. |
| **Anomali** | A-8 (§3) |

### 2.6 T1 ↔ T3 (giriş, yetki, oturum)

| | |
|---|---|
| **Bağlantı** | T1 ekranları T3'ün oturumunu kullanır; T1'in 20 izni T3'ün eylem yetkisi altyapısına (ADR-0007) eklendi (SYG-PERS-055). Yetki kapsamı veri katmanında uygulanır; kapsam dışı kişi `404` alır (SYG-PERS-051). Senkronizasyon, T3'ün hesap yaşam döngüsünü (istihdam bitince hesap kapanır) T1 adımlarından önce tamamlar (SYG-PERS-013). |
| **CI'da sınama** | `AccessControlApiTests`; uç başına yetki testleri; `RequirementBackwardScopeTests` (her izin onaylı bir SYG'de). Uçtan uca senaryo 2 (rolü olmayan personel listeyi göremez) ve 13 (TCKN ve geçiş kuralı). 7 kimlik senaryosu T1'in yanında da geçiyor. |
| **UAT'de sınama** | Rol yönetimi ekranı T4'te geleceği için İK rolü UAT'de betikle, denetim izine yazılarak atandı (`uat-ik-rolu-ata.sh`, #383). Bugün kan grubunu görme iznini taşıyan iki rolde 5 aktif hesap var (doğrulama raporu §4.4). |
| **Oturum** | T1 süresince giriş akışı değişmedi; giriş performansı T3'te ölçüldü (SYG-KMLK-077). |

### 2.7 Uygulama ↔ sır dosyası (veri anahtarı)

| | |
|---|---|
| **T1'in getirdiği** | Kan grubu, uygulamanın anahtarıyla AES-256-GCM ile şifrelenir. Anahtar veritabanında değil sır dosyasındadır (`PersonalDataProtection:Keys`; ADR-0020, BK-12). Anahtar yoksa veya biçimi geçersizse uygulama açılmaz (SYG-PERS-061). Anahtar değiştirilince yeniden şifreleme işi yalnızca Sistem Yöneticisiyle çalışır (SYG-PERS-062, `KR-138`). |
| **CI'da sınama** | `PersonalDataKeyStartupTests`, `PersonalDataProtectorTests`, `PersonalDataEncryptionApiTests`. Uçtan uca yığın anahtarı her kurulumda rastgele üretir. `env-example-check.mjs` (#391) compose'un kullandığı her değişkenin örnek ortam dosyasında olduğunu denetler. |
| **UAT'de sınama** | Kurulumda uygulama anahtarla açıldı; kan grubu şifreli okundu ve saklandı (153 kişi, performans raporu §2). |
| **Anomali** | A-12, A-13 (§3) |

---

## 3. Anomaliler

T3'ün A-1…A-7 numaralandırması sürdürülür.

| # | Arayüz | Tarih | Anomali | Bulunduğu yer | Düzeltme |
|---|---|---|---|---|---|
| A-8 | PostgreSQL | 01.11 | Veritabanı yerel ayarı `tr_TR`: SQL'deki `lower('I')` noktasız `ı` üretiyor, uygulama `i` üretiyordu. Arama anahtarlarının ≈%69'u etkilendi | Yerel deneme, gerçek veri | #306 → PR #308 |
| A-9 | LOGO | 02.11 | LOGO'daki 100 JPEG'de bayat EXIF yön etiketi vardı. Pikseller zaten dikti; LOGO etiketi yok sayıyor, HRMS uyguluyordu. 90 fotoğraf yatık görünüyordu | Yerel deneme, gerçek veri | #315 → PR #316 |
| A-10 | Tarayıcı ↔ API (dağıtım kimliği) | 21.10 | UAT'ye `main`'in atası olmayan bir dal commit'i kuruldu (`e488898`; kodu birleşen `f312510` ile aynı). Betik dağıtılan commit'in `main`'de olduğunu denetlemiyordu | T1 geliştirme sonu denetimi YB-04 | #391 → PR #407 (`main` ata denetimi) |
| A-11 | Konteyner (uçtan uca yığın) | 03.11 | Yeni zorunlu `E2E_PERSONAL_DATA_KEY` kurulum betiğine eklendi, kapatma betiğine eklenmedi; yığın kapanmıyordu | Yerel test aracı | #319 → PR #320 |
| A-12 | Sır dosyası | 12.11 | İki zorunlu değişken (`HRMS_APP_DB_*`, `PERSONAL_DATA_KEY_K1..K3`) örnek ortam dosyalarında yoktu; örnekten kurulan ortam açılmazdı | T1 konfigürasyon denetimi D-07 | #391 → PR #407 (CI denetimi) |
| A-13 | Konteyner (sentetik yığın) | 12.11 | 10.11 yük ölçümünden sonra PostgreSQL'in anonim birimi UAT sunucusunda kaldı (`down` `-v` olmadan) | T1 denetimi A-05 | Birim silindi; #391 (`down -v` kuralı CI'da). Yük betikleri `down -v` ile kapanır (#397) |

- **Nerede bulundu:** İkisi yerel denemede (gerçek veri), üçü denetimde, biri yerel test aracında. Hiçbiri CI'da bulunmadı.
- **Ortak neden:** Beşi ortam ve veri koşuludur (A-8, A-9 gerçek veri; A-10, A-12, A-13 ortam). T3'teki ders (UAT anomalilerinin üçü de ortam yapılandırmasıydı) T1'de de geçerli.
- **Önlemler artık otomatik:** `main` ata denetimi (`deploy-uat.sh`), örnek ortam dosyası ↔ compose ve `down -v` denetimi (`env-example-check.mjs`), ekran değişikliğinde yerel deneme (`KR-145`).
- **Gerçek veriye dayanan anomaliler** (A-8, A-9) ancak gerçek veriyle denemede bulunabilirdi. `KR-145` bu denemeyi onaydan önceye aldı.

---

## 4. Uçtan uca senaryolar

CI'da her PR'da, web (nginx) + API + PostgreSQL + Mailpit atılabilir yığında, gerçek
tarayıcıyla (Playwright). `18b7611`'de 22/22 geçti.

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
| Sürüm | `v0.2.0-89-g6dbe9d5` — commit `6dbe9d5` (etiketsiz ölçüm kurulumu; kabul adayı değil) |
| İmajlar | `dsg-hrms-api:v0.2.0-89-g6dbe9d5`, `dsg-hrms-web:v0.2.0-89-g6dbe9d5` (ve `:uat`); commit OCI `revision` etiketinde |
| Dağıtım | 09.11.2026 21:26 UTC, `deploy-uat.sh` (#381); sunucuda `VERSION` = `v0.2.0-89-g6dbe9d5` |
| `main` ile ilişkisi | `18b7611`'e kadar üretim kodu değişmedi (doğrulama raporu §1.2) |
| Kabul adayı | `v0.3.0-rc.1`: kurulum, canlı geri dönüş provası ve rapor güncellemesi #399'da |

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-11-15 | 1.0 | İlk sürüm: T1'in yedi arayüzü, A-8…A-13, uçtan uca senaryolar; UAT'de `6dbe9d5` (#397) | Bilgi İşlem |
