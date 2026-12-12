# Konfigürasyon Öğeleri Listesi

**Belge kimliği:** MAN.5-KOL
**Süreç:** MAN.5 — Konfigürasyon Yönetimi (`MAN.5.BP2`, `BP3`)
**Son güncelleme:** 2026-12-11 · **Sahibi:** Bilgi İşlem
**Kaynak:** T3 süreç denetimi, bulgu BULGU-05 (#132)

> Konfigürasyon öğesi (KÖ), değiştiğinde sistemin davranışını veya kanıtını değiştiren ve
> bu yüzden **kim, neyi, ne zaman değiştirdi** sorusunun cevaplanabilmesi gereken öğedir.
> Bu liste depodaki öğelerle birlikte **depo dışındaki** öğeleri de sayar. Bir öğe
> eklendiğinde veya yeri değiştiğinde liste PR ile güncellenir.

---

## 1. Baseline nasıl oluşur?

| Öğe grubu | Baseline | Kayıt |
|---|---|---|
| Depodaki öğeler (§2) | **Git etiketi** (`KR-097`): kabul adayı `vX.Y.0-rc.N`, kabul edilen `vX.Y.0` | `CHANGELOG.md` bölümü, etiket açıklaması |
| Dağıtılan yapı (§3.1) | Etiketten derlenen imajlar; commit OCI etiketinde | `TEC.10-gecis/kayitlar/uat-dagitim-kaydi.md`, sunucuda `deployments.log` |
| Depo dışı öğeler (§3.2, §3.2a, §3.3) | Bu listedeki konum ve değişiklik yolu | Konfigürasyon denetimi raporu (`raporlar/`) |

Modül kapanışında ve kabul adayı etiketlendiğinde konfigürasyon denetimi yapılır.
Denetim, depo dışı öğelerin bu listeyle uyumunu sınar. UAT'de her denetimde şunlar da sınanır: dinleyen portlar TCP **ve UDP** için (`ss -ltnup`); `secrets/` dizininin tamamı (yalnızca `.env.uat` bulunur, kopya yoktur); bekleyen yeniden başlatma ve `apt` geçmişi (#207). UAT denetimi `docker/verify-uat.sh` ile başlar; komutun dönemsel çalıştırılması yoktur (`KR-155`, #490).

---

## 2. Depodaki öğeler

Değişiklik yolu hepsinde aynıdır: dal → PR → CI → inceleme onayı (`KR-096`) → squash birleştirme.

| KÖ | Öğe | Yer | Not |
|---|---|---|---|
| KÖ-01 | Backend kaynak kodu | `src/backend/Dsg.Hrms.*` | |
| KÖ-02 | Backend testleri | `src/backend/tests/` | |
| KÖ-03 | Veritabanı migration'ları | `src/backend/Dsg.Hrms.Infrastructure/Data/Migrations/` | Uygulanmış migration değiştirilmez (ADR-0004); model–migration farkı CI'da denetlenir |
| KÖ-04 | Ön yüz kaynak kodu ve testleri | `src/frontend/dsg-hrms-web/src/`, `e2e/` | |
| KÖ-05 | Ön yüz metinleri | `src/frontend/dsg-hrms-web/src/locales/tr/` | SYG-KMLK-064 |
| KÖ-06 | API sözleşmesi | `docs/api/openapi-v1.json`; üretilen tipler `src/frontend/dsg-hrms-web/src/shared/api/generated/` | İkisi de derlemeden üretilir; güncelliği CI'da denetlenir |
| KÖ-07 | Bağımlılık sürümleri ve derleme ayarları | `src/backend/Directory.Packages.props`, `src/backend/Directory.Build.props`, `global.json`, `src/frontend/dsg-hrms-web/package-lock.json` | Açık taraması CI'da (.NET ve npm) |
| KÖ-08 | Gömülü veri | Yaygın parola listesi `src/backend/Dsg.Hrms.Infrastructure/Identity/Passwords/` | Kaynak ve lisans aynı klasörün README'sinde |
| KÖ-08a | Kurumsal logo dosyası | `assets/duzen_logo.png`; web imajındaki kopyası `src/frontend/dsg-hrms-web/public/brand/duzen_logo.png` | UAT'ye dağıtılır (KÖ-22). İki dosyanın aynılığı CI'da denetlenir (`brand-asset-check.mjs`, #90). Uygulamada değiştirilen logo ayrı öğedir (KÖ-51) |
| KÖ-09 | Konteyner imaj tanımları | `src/backend/Dsg.Hrms.Api/Dockerfile`, `src/frontend/dsg-hrms-web/Dockerfile` | Taban imajlar özetle (digest) sabit; trivy taraması CI'da; apt komutları yeniden denemeli (#455) |
| KÖ-10 | nginx yapılandırması | `src/frontend/dsg-hrms-web/nginx/` | TLS ve düz HTTP kipleri |
| KÖ-11 | Compose yığınları | `docker/compose.yml` (geliştirme), `compose.uat.yml`, `compose.e2e.yml`; uçtan uca yığının betikleri ve tohum verisi `docker/e2e/` (`up.sh`, `down.sh`, `seed.sql`); yük testi yığını `tools/load-test/` (uçtan uca yığınının üzerine; betikler, sentetik tohum ve fotoğraf; #397); TLS'siz kip için boş klasör `docker/tls-empty/` | Geçici yığınlar `down -v` ile kapanır; CI denetler (`env-example-check.mjs`, #391) |
| KÖ-12 | Örnek ortam dosyaları | `docker/.env.example`, `docker/.env.uat.example` | Yığının kullandığı her değişkeni içermeli ve fazlasını içermemeli (§ denetim D-04). **CI denetler (#391):** `env-example-check.mjs`, compose ↔ örnek birebir; T1'de iki zorunlu sır örneğe eklenmemişti (D-07) |
| KÖ-13 | Dağıtım, TLS ve veritabanı hesabı betikleri | `docker/deploy-uat.sh`, `rollback-uat.sh` (geri dönüş, `KR-144`; #394; doğrulaması `verify-uat.sh`, #493), `verify-uat.sh` (A6 doğrulaması; kurulumdan ve elle işlemlerden sonra, #490), `renew-tls.sh`, `acme-dns-hook.sh`, `uat-ik-rolu-ata.sh` (İK rolü ataması, T4'e kadar; #383); LOGO salt-okunur hesabının betiği `docker/logo/read-only-login.sql`; uygulamanın çalışma rolü `docker/postgres/` (`app-role.sql`, `apply-app-role.sh`; #244) | Hesapların kendisi KÖ-37 ve KÖ-40 |
| KÖ-14 | CI iş akışları ve betikleri | `.github/workflows/`, `.github/scripts/`; kapıların veri dosyaları: `.github/npm-audit-exceptions.json` (ön yüz bağımlılık kapısının süreli istisnaları) | İstisna dosyası bir kapının davranışını değiştirir; yalnızca kararla (`KR-149`) ve PR'la değişir |
| KÖ-14a | Depo ve araç ayarları | `.gitattributes`, `.gitignore`, `.gitleaks.toml` (CI sır taraması ayarı), `.githooks/` (commit mesajı kancası; `git config core.hooksPath .githooks`), `.config/dotnet-tools.json` (araç sürümleri; migration betiğini üreten `dotnet-ef` dahil) | `.gitignore` depo dışında kalan öğeleri (KÖ-30, KÖ-36, MAN.6 bilgi kayıt defteri) belirler |
| KÖ-15 | Git kancaları | `.githooks/` (`commit-msg`, `pre-push`) | Her makinede `core.hooksPath` ile etkinleştirilir (CONTRIBUTING §0) |
| KÖ-16 | GitHub şablonları ve sahiplik | `.github/ISSUE_TEMPLATE/`, PR şablonu, `CODEOWNERS` | |
| KÖ-17 | Proje belgeleri | `docs/` (ADR, karar defteri, 33061 kanıtları, şablonlar), `CHANGELOG.md`, `CONTRIBUTING.md`, `README.md` | |

## 3. Depo dışındaki öğeler

### 3.1 Dağıtılan yapı (UAT sunucusu)

| KÖ | Öğe | Yer | Değişiklik yolu | Doğrulama |
|---|---|---|---|---|
| KÖ-20 | API ve web imajları | Sunucuda `dsg-hrms-api:<sürüm>`, `dsg-hrms-web:<sürüm>` (ve `:uat`). Saklama kuralı: çalışan sürüm, önceki sürüm ve son baseline tutulur, gerisi silinir; derleme önbelleği en çok 10 GB (runbook §3.7, #450) | Yalnızca `deploy-uat.sh`; geri dönüşte `rollback-uat.sh` `:uat` etiketini taşır | `docker inspect` OCI etiketi (runbook §3.2) |
| KÖ-21 | Dağıtım kaydı | `/opt/dsg-hrms/deployments.log`, `/opt/dsg-hrms/VERSION` | Yalnızca `deploy-uat.sh` ve `rollback-uat.sh` yazar; "Dağıtan" `HRMS_DEPLOYER`'dan, depodaki kayıtla aynı değer (#451) | Depodaki kayıtla karşılaştırma |
| KÖ-22 | Sunucudaki kaynak kopyası | `/opt/dsg-hrms/src`, `/opt/dsg-hrms/docker`, `/opt/dsg-hrms/global.json`, `/opt/dsg-hrms/assets/`, `/opt/dsg-hrms/tools/load-test/` (yük betikleri, #446); dağıtımın ürettiği idempotent şema betiği `/opt/dsg-hrms/sema.sql` | Her dağıtımda silinip `git archive` ile yeniden yazılır; `sema.sql` her dağıtımda migration'lardan yeniden üretilir (`deploy-uat.sh`) | Elle değiştirilmez |

### 3.2 Sunucu yapılandırması (UAT)

| KÖ | Öğe | Yer | Sahibi | Değişiklik yolu |
|---|---|---|---|---|
| KÖ-30 | UAT sır dosyası | `/opt/dsg-hrms/secrets/.env.uat` (izin `600`) | Bilgi İşlem | Elle, runbook §2.2 ve §9–§10'a göre. **İçerik depoya girmez.** Değişken listesi KÖ-12'deki `.env.uat.example`'ın alt kümesidir (12.11.2026'da doğru değildi, D-08; #391 ile yeniden doğru ve CI'da denetleniyor). Özel nitelikli veri anahtarı üç yuvada tutulur (`PERSONAL_DATA_KEY_K1..K3`); döndürmede yeni anahtar bir sonraki boş yuvaya yazılır (runbook §5.1; ADR-0020 §3); varsayılanı olan isteğe bağlı değişkenler (ör. `IDENTITY_PUBLIC_BASE_URL`) yazılmayabilir (konfigürasyon denetimi 13.10.2026, D-08). `secrets/` dizininde yalnızca bu dosya bulunur; eski kopya bırakılmaz (#207). **Dağıtım betiği denetler (#391):** başka dosya varsa dağıtım durur (D-09) |
| KÖ-31 | UAT TLS sertifikası | `/opt/dsg-hrms/tls/` (nginx'in okuduğu kopya); certbot'un asılları `/etc/letsencrypt/` (`live/`, `archive/` — eski anahtarlar dahil, `renewal/<alan>.conf` — yenileme yapılandırması, `--deploy-hook` buraya `renew_hook` olarak yazılır, 10.12.2026'dan beri var ve `verify-uat.sh` denetler, #490; BK-12); dağıtım kancası `/usr/local/sbin/dsg-renew-tls.sh` (depodaki `docker/renew-tls.sh` kopyası, KÖ-13); doğrulama dosyaları `/opt/acme/` (kanca, beklenen kayıt, günlük; BK-31) | Bilgi İşlem | `renew-tls.sh` ile 90 günde bir, elle (`KR-067`, R-18). Bitiş: 01.03.2027 (yenileme 01.12.2026, #386) |
| KÖ-32 | NTP kaynakları | `/etc/chrony/sources.d/dsg-hrms-ntp.sources` | Bilgi İşlem | Elle, runbook NTP bölümü (#103, R-21) |
| KÖ-33 | Docker Engine ve işletim sistemi | UAT sunucusu (Ubuntu 26.04) | Bilgi İşlem | **İşletim sistemi güvenlik güncellemeleri** `unattended-upgrades` ile kendiliğinden kurulur; iz `/var/log/apt/history.log`. **Docker Engine ve sürüm yükseltmeleri** elle, runbook §2.1. Yeniden başlatma gerektiğinde (`/var/run/reboot-required`) duyurulmuş bir zamanda yapılır; son yeniden başlatma 13.10.2026 (#207). Masaüstü kurulumundan kalan Avahi ve CUPS servisleri 13.10.2026'da kapatıldı ve maskelendi (#207, runbook §6). Her konfigürasyon denetiminde `apt` geçmişi ve bekleyen yeniden başlatma sınanır (§1) |
| KÖ-34 | SSH erişimi | UAT sunucusu `/root/.ssh/authorized_keys`; geliştirici makinesinde `~/.ssh/dsg-hrms-uat` | Bilgi İşlem | Elle. Anahtarla erişim; parola girişi bilerek açık (`KR-102`, #174) |
| KÖ-35 | ~~Webmin yönetim paneli~~ | — | — | **Kaldırıldı (06.10.2026, #179).** 06.10.2026'da belgelenmemiş olarak bulunmuştu; kullanılmıyordu |

### 3.2a Yerel geliştirme ortamı

| KÖ | Öğe | Yer | Sahibi | Değişiklik yolu |
|---|---|---|---|---|
| KÖ-36 | Yerel geliştirme ortamı (Docker Desktop yığını ve sır dosyası) | Geliştirici makinesi: `docker/compose.yml` ile kurulan yığın; sır dosyası `docker/.env` (depo dışı, `.gitignore`'da) | Bilgi İşlem | Elle. Ortam gerçek LOGO verisiyle ve gerçek SMTP/NetGSM gönderimiyle çalışır (28.09.2026 kararı); `docker/.env` gerçek sırları tutar, **içeriği depoya girmez**, değişken listesi KÖ-12'deki `docker/.env.example` ile aynıdır. Ortam her güncellendiğinde hangi commit'ten derlendiği imaja yazılır: `HRMS_GIT_COMMIT=$(git rev-parse HEAD) docker compose -f docker/compose.yml up -d --build api web` ile `org.opencontainers.image.revision` etiketi (#391; etiket yoksa "bilinmiyor"); "yerelde denenir, sonra UAT'ye gider" kuralı bunu gerektirir. Baseline değildir, kabul kanıtı üretmez. Verisi MAN.6 bilgi kayıt defterinde (BK-15) |
| KÖ-37 | Uygulamanın veritabanı çalışma rolü (`hrms_app`) | UAT ve yerel PostgreSQL; parola sır dosyasında (`HRMS_APP_DB_PASSWORD`, KÖ-30, KÖ-36) | Bilgi İşlem | `docker/postgres/apply-app-role.sh` ile her dağıtımda uygulanır (KÖ-13). Şemanın sahibi değildir, süper kullanıcı değildir; denetim tablolarında `UPDATE`/`DELETE` yetkisi yoktur (`KR-118`). Yetkileri `ApplicationRoleTests` sınar; dağıtım betiği API'nin bu rolle bağlandığını doğrular (#244, B-01; #392) |

### 3.3 Dış hizmetler ve kurum altyapısı

| KÖ | Öğe | Yer | Sahibi | Not |
|---|---|---|---|---|
| KÖ-40 | LOGO salt-okunur veritabanı hesabı | LOGO SQL Server | Bilgi İşlem | `DENY` yazma; CI'da benzer hesapla sınanır (PR #76) |
| KÖ-41 | NetGSM hesabı ve gönderici başlığı | NetGSM | Bilgi İşlem | Başlık `DUZEN` (PRM-ENT-03) |
| KÖ-42 | SMTP gönderen hesabı | `mail.duzen.com.tr` | Bilgi İşlem | PRM-ENT-05 |
| KÖ-43 | E-posta sunucusu sertifikası (587) | `mail.duzen.com.tr` Postfix | Bilgi İşlem (e-posta yöneticisi) | Sectigo; bitiş **27.03.2027**; bitişten 2–3 gün önce yenilenir, ardından Postfix yeniden yüklenir (R-20) |
| KÖ-44 | DNS kayıtları | Kurum DNS'i: `insankaynaklaritest` A kaydı, DNS-01 TXT kaydı | Kurum DNS yöneticisi | TXT kaydı her yenilemede elle (R-18) |
| KÖ-45 | GitHub depo ayarları | Depo: etiketler, milestone'lar, Actions izinleri, plan | Bilgi İşlem | Sunucu tarafı dal koruması yok (`KR-055`, R-16) |

### 3.4 Uygulama içindeki yapılandırma

| KÖ | Öğe | Yer | Değişiklik yolu |
|---|---|---|---|
| KÖ-50 | Sistem parametreleri (PRM-*) | Veritabanı `settings.system_parameter`; varsayılanlar kodda (`ParameterCatalog`), bir kısmı yapılandırmadan | Parametre ekranı (Sistem Yöneticisi); her değişiklik denetim izinde (SYG-KMLK-075, 076) |
| KÖ-51 | Kurumsal logo | Veritabanı | Parametre ekranı (SYG-KMLK-069) |
| KÖ-52 | Rol ve izin atamaları | Veritabanı; izin kodları kodda sabit | T4'e kadar: migration, ilk yönetici yapılandırması (`KR-089`) ve UAT'de İK rolü için `docker/uat-ik-rolu-ata.sh` (#383); atamalar denetim izinde |

> **KÖ sayılmayanlar:** UAT veritabanındaki iş verisi (personel, hesaplar, denetim izi)
> konfigürasyon değil **veridir**; yedekleme kuralı `KR-098`'dedir. CI yapıtları kanıttır;
> kalıcı özeti `TEC.9-dogrulama/kayitlar/` altındadır (#136).

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-10-05 | 1.0 | İlk oluşturma (#132) | Bilgi İşlem |
| 2026-10-06 | 1.1 | KÖ-34 SSH anahtarı; KÖ-35 Webmin eklendi (#177) | Bilgi İşlem |
| 2026-10-06 | 1.2 | KÖ-35 Webmin kaldırıldı; KÖ-43 yeni sertifika (#179) | Bilgi İşlem |
| 2026-10-13 | 1.3 | §1: UAT denetiminde UDP dinleyiciler, `secrets/` dizininin tamamı ve yeniden başlatma da sınanır (#207) | Bilgi İşlem |
| 2026-10-14 | 1.4 | T3 konfigürasyon denetimi (B-2, B-3, D-08): KÖ-06, KÖ-07, KÖ-08 yolları tam yazıldı; KÖ-08a (logo dosyası) ve KÖ-14a (depo ve araç ayarları) eklendi; KÖ-11 ve KÖ-13 sayılmayan dosyalarla tamamlandı; KÖ-22 `global.json`, `assets/`, `sema.sql`; KÖ-30 değişken listesi notu; KÖ-33 otomatik güvenlik güncellemeleri, yeniden başlatma ve Avahi/CUPS (#207); §3.2a KÖ-36 yerel geliştirme ortamı (#214) | Bilgi İşlem |
| 2026-11-14 | 1.5 | KÖ-12 compose ↔ örnek CI denetimi; KÖ-30 sır dizini dağıtım betiğinde; KÖ-36 yerel imajda commit etiketi (T1 konfigürasyon denetimi D-07, D-09, KÖ-36; #391) | Bilgi İşlem |
| 2026-11-14 | 1.6 | KÖ-13 `docker/postgres/` ve `uat-ik-rolu-ata.sh`; KÖ-30 anahtar yuvaları ve alt küme notu; KÖ-31 `/opt/acme/`; KÖ-37 çalışma rolü; KÖ-52 değişiklik yolu (T1 konfigürasyon denetimi Ö-7, A-08; #392) | Bilgi İşlem |
| 2026-11-15 | 1.7 | KÖ-13: `rollback-uat.sh` (#394) | Bilgi İşlem |
| 2026-11-15 | 1.8 | KÖ-11: yük testi yığını `tools/load-test/` (#397) | Bilgi İşlem |
| 2026-11-18 | 1.9 | KÖ-14: kapıların veri dosyaları, `npm-audit-exceptions.json` (`v0.3.0-rc.1` konfigürasyon denetimi B-3; #399) | Bilgi İşlem |
| 2026-11-19 | 1.10 | KÖ-22: sunucuya aktarılan yük betikleri `/opt/dsg-hrms/tools/load-test/` (#446) | Bilgi İşlem |
| 2026-11-19 | 1.11 | KÖ-20: imaj saklama kuralı ve derleme önbelleği sınırı (`v0.3.0-rc.1` konfigürasyon denetimi B-1, D-21; #450) | Bilgi İşlem |
| 2026-11-19 | 1.12 | KÖ-21: geri dönüş betiği de yazar; "Dağıtan" tek kaynaktan (`v0.3.0-rc.1` konfigürasyon denetimi B-2, D-02; #451) | Bilgi İşlem |
| 2026-11-19 | 1.13 | KÖ-09: imaj tanımlarında apt yeniden denemeli (#455) | Bilgi İşlem |
| 2026-12-01 | 1.14 | KÖ-31: sertifika yenilendi, bitiş 01.03.2027 (#386) | Bilgi İşlem |
| 2026-12-09 | 1.15 | KÖ-14a: `.githooks/`; KÖ-31: `/etc/letsencrypt/` ve dağıtım kancası `/usr/local/sbin/dsg-renew-tls.sh` (T1 modül sonu konfigürasyon denetimi D-17, D-23; #485) | Bilgi İşlem |
| 2026-12-10 | 1.16 | KÖ-13: `verify-uat.sh`; KÖ-31: yenileme yapılandırmasında `renew_hook` ve denetimi; §1 denetim `verify-uat.sh` ile başlar (`KR-155`, #490) | Bilgi İşlem |
| 2026-12-11 | 1.17 | KÖ-13: geri dönüş `verify-uat.sh` ile doğrular; betikler CI'da yerel kipte sınanır (#493) | Bilgi İşlem |
