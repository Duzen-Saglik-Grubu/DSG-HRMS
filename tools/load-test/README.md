# Yük Testi Betikleri (T1)

**Amaç:** T1'in performans gereksinimlerini (KPÖ-PERS-1, 2, 5; SYG-PERS-076, 077, 079)
10.11.2026 ölçümüyle **aynı yöntemle** yeniden ölçmek. Yöntem ve sonuçlar:
[`docs/33061/TEC.9-dogrulama/raporlar/2026-11-10-t1-performans-olcumu.md`](../../docs/33061/TEC.9-dogrulama/raporlar/2026-11-10-t1-performans-olcumu.md).
Betikler o ölçümde kullanılanlardır; #388 kararıyla depoya alındı (#397).

---

## 1. Güvenlik kuralları

- **Yalnızca sentetik yığın.** Betikler UAT'den ayrı bir Docker projesinde (`dsg-hrms-yuk`) kendi veritabanını kurar ve yalnızca `127.0.0.1` portlarına bağlanır. UAT'nin veya üretimin veritabanına ve adresine yöneltilmez.
  - **Neden?** Gerçek UAT'de 10 dakikalık profil gerçek kişiler için binlerce görüntüleme kaydı yazar. Bu kayıtlar değiştirilemez ve 10 yıl saklanır (`KR-109`).
- **Gerçek veri yok.** Kişiler `seed-gen.mjs`'nin ürettiği uydurma kayıtlardır. TCKN'ler 3 ile başlar ve sağlamadan geçmez. Fotoğraf tek bir sentetik görüntüdür (`synthetic-photo.jpg`: gürültülü renk geçişi, 300 × 400, 16 KB).
- **LOGO'ya bağlanılmaz.** Senkronizasyon (KPÖ-PERS-3) ve fotoğraf özeti sorgusu (KPÖ-PERS-4) bu betiklerle ölçülmez (§4).
- **Sır yok.** Anahtarlar ve ölçüm parolası her kurulumda rastgele üretilir ve yalnızca sahibinin okuyabildiği iş klasöründe (`$TMPDIR/dsg-hrms-yuk/load.env`) durur. Ekrana yazılmaz; `down.sh` siler.
- **Yığın birimleriyle kapanır.** `down.sh` `down -v` kullanır. PostgreSQL'in anonim birimi geride kalmaz (#391; 10.11 ölçümünden sonra kalmıştı, T1 denetimi A-05).
- **Mesai dışında.** Ölçüm UAT sunucusunda, UAT ile aynı donanımda koşar. Liste senaryolarında 2 çekirdek dolar (yük ≈3).

## 2. Dosyalar

| Dosya | Ne yapar |
|---|---|
| `up.sh` | Yığını kurar: anahtarlar, PostgreSQL ve Mailpit, şema, uçtan uca tohumu, sentetik tohum, kısıtlı uygulama rolü, API ve web, ölçüm hesapları |
| `run.sh` | Bir senaryoyu çalıştırır; sunucu yükünü başta ve sonda yazar |
| `down.sh` | Kapsayıcıları, ağı, birimleri ve iş klasörünü siler |
| `personnel-load.mjs` | Yük istemcisi: 20 sanal kullanıcı, istekler arası 5 sn, aynı anda en çok 6 fotoğraf; çıktı tek satır JSON |
| `seed-gen.mjs` | Sentetik tohum: UAT dağılımında kişi, istihdam, atama, fotoğraf; kan grubu herkeste, uygulamanın biçimiyle şifreli |
| `accounts.sql` | 20 ölçüm hesabı (İK rolü); aynı hesapla yeni oturum öncekini kapattığı için her sanal kullanıcının kendi hesabı var |
| `compose.override.yml` | Uçtan uca yığınının (`docker/compose.e2e.yml`) imajlarını UAT'de derlenmiş imajlarla değiştirir |
| `lib.sh` | Ortak tanımlar; Node.js yoksa `node:24-alpine` kapsayıcısında çalıştırır |
| `synthetic-photo.jpg` | Sentetik fotoğraf |

## 3. Kullanım

### 3.1 UAT sunucusunda (ölçüm)

Ön koşul: Ölçülecek sürüm `deploy-uat.sh` ile kurulmuş olmalı. Betik şunları yapar:
- kaynağı ve bu yük betiklerini (`tools/load-test`, #446) `/opt/dsg-hrms`'ye koyar;
- şema betiğini `/opt/dsg-hrms/sema.sql`'e yazar;
- imajları `:uat` etiketiyle bırakır.

Böylece hem ölçülen ikili dosya hem ölçen betikler UAT'de kurulu commit'ten gelir.

```bash
cd /opt/dsg-hrms
bash tools/load-test/up.sh                 # ~1 dk; sonda toplamları yazar
bash tools/load-test/run.sh list           # KPÖ-PERS-1, 10 dk
bash tools/load-test/run.sh card           # KPÖ-PERS-2, 10 dk
bash tools/load-test/run.sh blood-group    # KPÖ-PERS-5, 10 dk
bash tools/load-test/down.sh
```

Ortam değişkenleri (`up.sh` başlığında): `LOAD_IMAGE_TAG` (vars. `uat`), `LOAD_SCHEMA`,
`LOAD_PERSONS` / `LOAD_ACTIVE` (vars. 1.378 / 565, UAT 10.11.2026), `LOAD_WORK`. Veri
dağılımı değiştiyse kişi sayıları UAT'nin güncel toplamlarıyla verilir.

### 3.2 Yerelde (betik sınaması)

Yerel imajlarla ve kısa sürelerle betiklerin çalıştığı sınanabilir. Sonuçlar KPÖ ölçümü
**sayılmaz**: donanım farklıdır.

```bash
dotnet ef migrations script --idempotent --project src/backend/Dsg.Hrms.Infrastructure \
  --startup-project src/backend/Dsg.Hrms.Api --context HrmsDbContext --output /tmp/sema.sql
LOAD_IMAGE_TAG=dev LOAD_SCHEMA=/tmp/sema.sql bash tools/load-test/up.sh
bash tools/load-test/run.sh list 30
bash tools/load-test/down.sh
```

`dotnet ef`, bağlantı dizesi ve JWT anahtarı ister; `docker/e2e/up.sh`'deki tasarım
zamanı değerleri kullanılır. Uçtan uca yığın aynı portları (8090, 8025) kullanır;
ikisi aynı anda açılmaz.

## 4. Sonuçların rapora yazılması

| Çıktı alanı | Rapordaki sütun |
|---|---|
| `samples`, `failed` | Ölçüm, Hatalı |
| `p50`, `p90`, `p95`, `p99`, `min`, `max` (ms) | Aynı adlı sütunlar; hedefle karşılaştırılan p95 |
| `pages_per_s`, `avg_photos` | Sayfa/sn, Ort. fotoğraf |
| `run.sh`'nin yük satırları | Sunucu yükü |

- Yeni ölçüm yeni bir rapor sürümü ya da yeni rapor olarak yazılır. Eski sonuç silinmez (TEC.9 YAKLAŞIM §6).
- Raporda ölçülen sürüm (`VERSION`, commit) ve yığının toplamları (`up.sh` çıktısı) yazılır.
- **KPÖ-PERS-3** UAT'nin çalışma kayıtlarından okunur (`personnel.sync_run`; raporun §4.1 yöntemi, yalnızca süreler).
- **KPÖ-PERS-4**, fotoğraf özeti sorgusu değişmedikçe yinelenmez. Yinelenirse LOGO'da salt okunur oturumla, bir kez ve mesai dışında çalıştırılır (raporun §5.1 yöntemi; onay gerekir).

## 5. Bakım

`seed-gen.mjs`, ölçülen sürümün şemasına göre yazılmıştır (`v0.2.0-89-g6dbe9d5`, 35
migration). Şema değişirse `up.sh` tohumu yüklerken `ON_ERROR_STOP` ile durur. Tohum o
zaman yeni şemaya uyarlanır ve yerelde sınanır (§3.2).
