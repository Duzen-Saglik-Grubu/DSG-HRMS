# T1 Modül Kapanışı Konfigürasyon Denetimi — `v0.3.0`

**Belge kimliği:** MAN.5-KD-2026-12-09
**Süreç:** MAN.5 — Konfigürasyon Yönetimi (`MAN.5.BP5`)
**Denetlenen yapı:** UAT'de çalışan `v0.3.0` (= `v0.3.0-rc.1`, commit `42d62bf`; 18.11.2026 19:05 UTC kurulumu); `main` @ `a6ae09b`
**Ölçüt:**
- `konfigurasyon-ogeleri.md` 1.14;
- `YAKLASIM.md` §2.4;
- `KR-110` (tam denetim, her modül kapanışında);
- `TEC.10-gecis/surum-kontrol-listesi.md` C2; `KR-101` (bilgi kayıt defterinin depo dışı konumlarla karşılaştırılması).

**Son güncelleme:** 2026-12-09
**Tarih:** 2026-12-09 (sunucu ölçümleri 09:51–10:00 UTC) · **Denetleyen:** Bilgi İşlem · **Kaynak:** sürüm kontrol listesi C2 (#485); önceki denetim `2026-11-18-v0.3.0-rc.1-konfigurasyon-denetimi.md`

> Denetim şu soruyu cevaplar: **UAT'de çalışan yapı, baseline'da ve kayıtlarda yazan yapı mı?**
> - Sunucuda yalnızca okuma komutları çalıştırıldı.
> - Sır dosyasında yalnızca **değişken adları** listelendi (`grep -oE '^[A-Z0-9_]+='`); içerik açılmadı.
> - Veritabanından yalnızca migration sayısı ve son kimlik okundu.
> - Sağlık uçlarından yalnızca durum alanları okundu.
> - Depo dışı konumlarda yalnızca dosya ve klasör **adları** listelendi.
> - LOGO'ya bağlanılmadı.

---

## 1. Sonuç

| | Sayı |
|---|---|
| Denetim maddesi | 23 |
| Uygun | **16** |
| Kısmen uygun (gözlem veya öneri var) | 6 — D-02, D-11, D-15, D-17, D-21, D-23 |
| Uygunsuzluk | **1** — D-14 |

UAT'de çalışan imajlar, `VERSION`, dağıtım kaydı ve veritabanı şeması **birbiriyle ve
`v0.3.0` baseline'ıyla tutarlı**:
- UAT `42d62bf` çalıştırıyor; `v0.3.0` etiketi aynı commit'i gösteriyor;
- şemadaki 38 migration etiketteki 38 migration'la aynı;
- dışarıya açık portlar yalnızca TCP 22, 80, 443.

18.11.2026 denetiminin üç bulgusu da kapandı (D-20). Disk %72'den **%18**'e indi (#450).

Yeni bulgular:
- **Bekleyen yeniden başlatma (D-14, orta):** Sunucu 25.11.2026'dan beri yeni çekirdeği bekliyor (14 gün); bugün bir çekirdek ve `libc6` daha kuruldu. 12.11'deki B-4'ün tekrarı. Yeniden başlatmayı hatırlatan ya da yakalayan bir denetim yok.
- **Bilgi kayıt defteri (D-21, düşük):** İK belgelerini üreten `Masaüstü\HRMS\_araclar\md2docx` defterde yok. Bu PR'da BK-34 olarak eklendi.
- **TLS konumları (D-23, düşük):** certbot'un asılları (`/etc/letsencrypt/`) ve dağıtım kancası (`/usr/local/sbin/dsg-renew-tls.sh`) öğe listesinde ve defterde yoktu; 01.12'deki sapmanın kaynağı bu listede olmayan yapılandırmaydı (Ek A A-05). Bu PR'da KÖ-31 ve BK-12'ye eklendi.

---

## 2. Maddeler

### 2.1 Baseline ve sürüm kayıtları

| # | Madde | Yöntem | Sonuç |
|---|---|---|---|
| D-01 | Etiket ve CHANGELOG (`KR-097`) | `git for-each-ref refs/tags`, `git tag -n1`, `CHANGELOG.md` | ✅ `v0.3.0` açıklamalı etiket (09.12.2026), `42d62bf`'yi gösteriyor; `v0.3.0-rc.1` ile aynı commit. CHANGELOG'da `[0.3.0] — 2026-12-08` bölümü var (PR #482). Etiket açıklaması "v0.3.0 - T1 Personel Yonetimi" |
| D-02 | Dağıtım kaydı depo ↔ sunucu (KÖ-21) | `deployments.log` ↔ `uat-dagitim-kaydi.md` | ⚠️ **12/12 satırda zaman, sürüm ve commit aynı.** 18.11'den sonra kurulum yapılmadı; `v0.3.0` notu depoda elle eklendi (#481), sunucu kaydına satır yazılmadı (yeniden kurulum yok, `KR-097`). "Dağıtan" alanının geçmiş satırlardaki farkı 18.11 denetiminde (D-02) kayıtlı; ortak kaynak kuralı (#451) henüz bir kurulumda sınanmadı |
| D-03 | `VERSION` dosyası | `cat /opt/dsg-hrms/VERSION` | ✅ `v0.3.0-rc.1 42d62bf5…`. Yeniden kurulum olmadığı için `v0.3.0` yazmıyor; commit baseline'la aynı |

### 2.2 UAT'de çalışan yapı (KÖ-20…KÖ-22, KÖ-30…KÖ-33)

| # | Madde | Yöntem | Sonuç |
|---|---|---|---|
| D-04 | Çalışan imajların commit etiketi (KÖ-20) | `docker inspect … org.opencontainers.image.revision` | ✅ `dsg-hrms-uat-api` ve `-web`: `42d62bf5…`; üçü de `healthy`, yeniden başlama 0. API kapsayıcısı 07.12.2026 15:41 UTC'de izin listesi için `up -d` ile yeniden oluşturuldu (#475); imaj aynı (`a53b93ef8e1f`). Web kapsayıcısı 18.11'den beri aynı (`5d1222a84885`) |
| D-05 | Veritabanı şeması (KÖ-03) | `__ef_migrations_history` sayısı ve son kimlik ↔ `git ls-tree 42d62bf …/Migrations` | ✅ 38/38; son migration iki tarafta `20261117160540_T1AssignmentMirror`. `main`'de de 38 (yeni migration yok) |
| D-06 | Çalışan commit ile `main` farkı | `git diff --stat 42d62bf a6ae09b -- src`, `git log 42d62bf..a6ae09b` | ✅ 22 commit. `src/`'de 14 dosya: güvenlik yükseltmeleri (#443, #473), günlük maskeleme ve tanımlayıcı denetimleri (#464, #465), görünüm seçimi düzeltmesi (#469), API imajında apt yeniden deneme (#455). Hepsi `[Yayımlanmamış]`'ta; bir sonraki sürümle UAT'ye gider |
| D-07 | Örnek ortam dosyaları yığınları karşılıyor (KÖ-12) | `env-example-check.mjs` (CI) | ✅ Her PR'da denetleniyor; dönemde değişmedi |
| D-08 | Sır dosyasının değişken adları (KÖ-30) | `.env.uat` adları ↔ `.env.uat.example` | ✅ 23 ad; 18.11 ile aynı küme. Dosya 07.12.2026 14:51'de değişti (izin listesine T1 kabul katılımcıları, #475); yalnızca değer değişti, ad eklenmedi |
| D-09 | `secrets/` dizininde yalnızca `.env.uat` (KÖ-30) | `ls -la /opt/dsg-hrms/secrets` | ✅ Yalnızca `.env.uat` (`600 root`), dizin `700` |
| D-10 | Dinleyen portlar (runbook §6, KÖ-33) | `ss -ltnup` | ✅ Dışarıya açık: TCP 22, 80, 443. Yalnızca yerel: 5299 (API), 5434 (PostgreSQL), 53, 323/udp |
| D-11 | UAT TLS sertifikası (KÖ-31) | `openssl s_client` (127.0.0.1:443, SNI), `/etc/letsencrypt/renewal/*.conf` | ⚠️ `CN=insankaynaklaritest.duzen.com.tr`, bitiş **01.03.2027 17:53:53 GMT** (82 gün); 01.12.2026'da yenilendi (#386). Yenileme yapılandırmasında `renew_hook` yok: 01.12'deki komut `--deploy-hook` olmadan çalıştırıldığı için silindi. Komut runbook §7.2'de düzeltildi ve belge tutarlılığı kural 12 denetliyor (#386). Yapılandırma bir sonraki yenilemede (pencere 30.01.2027) düzelecek. `certbot.timer` kapalı (elle DNS-01) |
| D-12 | Sağlık uçları (KÖ-40…42) | `curl 127.0.0.1:5299/health/{ready,notifications,sync}` (yalnızca durum) | ✅ Üçü de `200 Healthy`; `/health/notifications`'ta dört bileşenin dördü `Healthy` (`correction-notice-recipient` dahil) |
| D-13 | NTP (KÖ-32) | `timedatectl` | ✅ `System clock synchronized: yes` |
| D-14 | İşletim sistemi güncellemeleri ve yeniden başlatma (KÖ-33) | `uname -r`, `uptime -s`, `/var/run/reboot-required.pkgs`, `dpkg.log` | ❌ Çalışan çekirdek `7.0.0-43`; son yeniden başlatma 13.11.2026 23:39. **Bekleyen yeniden başlatma var:** `linux-image-7.0.0-44` 25.11.2026'da, `linux-image-7.0.0-48`, `libc6` ve `dbus` 09.12.2026 06:08–06:09'da kuruldu. Güvenlik güncellemeleri 14 gündür etkin değil. 12.11 denetiminin B-4'ü aynıydı; 13.11'de yeniden başlatılarak kapatıldı, ama tekrarı önleyen bir denetim konmadı. Bulgu B-1 |
| D-15 | Geçici yığın kalıntısı ve imajlar | `docker ps -a`, `docker volume ls -f dangling=true`, `docker network ls`, `docker images`, `docker system df` | ⚠️ Sahipsiz birim 0, fazla ağ yok, derleme önbelleği 0. 9 imaj, 5,5 GB (geri kazanılabilir 2,9 GB). Saklama kuralına uyanlar: çalışan sürüm, aynı şemadaki önceki sürüm (`v0.2.0-113-g1eaee8f`) ve son baseline (`v0.2.0` = `rc.5`). Kural dışında kalan iki ölçüm imajı (`node:24-alpine`, `axllent/mailpit:v1.27`) 18.11'den beri duruyor (G-1) |
| D-16 | Depo dışı adlar ↔ öğe listesi (UAT) | `ls -la /opt`, `/opt/dsg-hrms`, `/opt/acme` (yalnızca adlar) | ✅ `/opt/dsg-hrms`: `VERSION`, `deployments.log` (KÖ-21); `assets/`, `docker/`, `src/`, `global.json`, `sema.sql` (KÖ-22); `secrets/` (KÖ-30); `tls/` (KÖ-31). `/opt/acme`: `hook.sh`, `expected-record.txt`, `certbot.log` (KÖ-31, BK-31). Yedek dosyası yok (BK-13). KÖ-22'deki `tools/load-test/` sunucuda henüz yok: #446'dan sonra kurulum yapılmadı, bir sonraki kurulumda gelir |
| D-17 | Depodaki yeni öğeler listede (KÖ-01…17) | `git diff --name-status 9dedb56..a6ae09b` (src/ ve docs/ dışı) | ⚠️ Yeni dosyalar: `.github/scripts/apt-retry-check.mjs`, `issue-metadata-sweep.mjs`, `open-points-check.mjs` (KÖ-14) ✅. Değişenler: `.githooks/commit-msg`, iş akışları, `docker/deploy-uat.sh`, `rollback-uat.sh`, `tools/load-test/README.md` — hepsi listedeki öğeler. `.githooks/` öğe listesinde açıkça anılmıyor; KÖ-14a'ya yazılması önerilir (Ö-4) |
| D-18 | Yerel geliştirme ortamı (KÖ-36) | yerel `docker inspect`, `docker volume ls` | ✅ Yerel imajın commit etiketi `a6ae09b`, yani `main` ile aynı; sahipsiz birim 0 |

### 2.3 Telafi kontrolleri ve önceki bulgular

| # | Madde | Yöntem | Sonuç |
|---|---|---|---|
| D-19 | Telafi kontrolleri örneklemi (`9dedb56..a6ae09b`, 19 commit; 18.11–09.12) | `gh run list` (branch-protection-check, main-health-sweep, ci) | ✅ Sonuçlar: Dal Koruma Denetimi: 20 çalışma; 18 `success`, 1 `startup_failure` (07.12, GitHub Actions başlatma hatası, #478–#480), 1 `cancelled` (09.12, aynı çalışmanın yeniden denemesi elle iptal edildi, #483–#484). · `main-health-sweep`: 37 çalışma, hepsi `success`; doğrulanmamış `main`'i ertesi gece yakaladı (#478–#480). · `main` CI iki kez kırmızıya düştü (`94b8ec1` #443, `d3ba13a` #469); kayıtlar otomatik açıldı ve kapandı. `a6ae09b`'nin üç push iş akışı da başarılı |
| D-20 | 18.11 denetiminin bulguları | Önceki rapor §3; sunucu ve depo | ✅ Üçü de kapandı: **B-1** (disk): #450; disk %18, derleme önbelleği 0, kurulum betiği eşik ve temizlik yapıyor (D-15). · **B-2** (Dağıtan): #451; ortak kaynak betikte. · **B-3** (öğe listesi): 1.9 ve 1.10 (KÖ-14, KÖ-22). Ö-5 (TLS) 01.12'de yapıldı (D-11) |

### 2.4 Bilgi kayıt defteri ↔ depo dışı konumlar (`KR-101`)

| # | Madde | Yöntem | Sonuç |
|---|---|---|---|
| D-21 | `Masaüstü\HRMS` ↔ bilgi kayıt defteri | `ls -la` (yalnızca adlar) ↔ `bilgi-kayit-defteri.md` | ⚠️ 18 adın 17'si bir kayda bağlı: BK-20, BK-21 (`DSG-HRMS_*_Gereksinimleri.xlsx`, yedek, `…_Sistem_Yonetimi_Parametreleri.xlsx`), BK-22, BK-23, BK-26, BK-27, BK-28, BK-32, BK-33. **`_araclar\md2docx` (İK Word belgelerini üreten dönüştürücü) hiçbir kayıtta yok.** Bu PR'da BK-34 olarak eklendi. `T3_Kabul_IK_Inceleme` BK-23'e göre 14.10'dan beri silinebilir durumda; `T1_Kabul_IK_Inceleme` ve `T1_Prova` artık depoda (BK-32, BK-33, #481) |
| D-22 | UAT depo dışı konumlar ↔ bilgi kayıt defteri | D-16 | ✅ `/opt/dsg-hrms/secrets` (BK-12), `/opt/acme` (BK-31), `deployments.log`; yedek kopyası yok (BK-13) |
| D-23 | Runbook'taki TLS sunucu yolları ↔ öğe listesi ve defter | `ls -d /etc/letsencrypt/*`, `ls /usr/local/sbin` (yalnızca adlar) ↔ runbook §7 "Yer" tablosu | ⚠️ Sunucuda `/etc/letsencrypt/` (`live/`, `archive/`, `renewal/<alan>.conf`) ve `/usr/local/sbin/dsg-renew-tls.sh` var; runbook §7 ikisini anıyor, ama KÖ-31, KÖ-13 ve BK-12 anmıyordu. Özel anahtarın asılları ve eski anahtar arşivi kayıt dışıydı. **Bu PR'da KÖ-31 ve BK-12'ye eklendi** (öğe listesi 1.15, defter 1.18) |

---

## 3. Bulgular

| # | Bulgu | Önem | Madde |
|---|---|---|---|
| B-1 | UAT 25.11.2026'dan beri yeniden başlatma bekliyor; çekirdek ve `libc6` güvenlik güncellemeleri etkin değil. 12.11'deki B-4'ün tekrarı: o zaman madde kapandı, tekrarı önleyen denetim konmadı. Kurulum betiği, sağlık taraması ya da runbook bekleyen yeniden başlatmanın süresini sınamıyor | **Orta** | D-14 |
| B-2 | `_araclar\md2docx` bilgi kayıt defterinde yok. **Bu PR'da kapandı** (BK-34) | Düşük | D-21 |
| B-3 | TLS yenilemesinin sunucu konumları öğe listesinde ve defterde yoktu. **Bu PR'da kapandı** (KÖ-31, BK-12). Kalıcı önlem: runbook'un "Yer" tablolarındaki her mutlak sunucu yolunun bir KÖ veya BK kaydında geçtiği belge tutarlılığı denetimine eklenir | Düşük | D-23 |

---

## 4. Önerilen düzeltmeler

Bu denetim sunucuda hiçbir öğeyi değiştirmedi. Sunucuda yapılacak işler ayrıca onay ister.

| # | Öneri | Bulgu | Sahibi |
|---|---|---|---|
| Ö-1 | **Onayla, iş saatleri dışında:** UAT yeniden başlatılır; ardından A6 kısa kontrolü (sağlık, portlar, çalışan commit) yapılır ve sonuç dağıtım kaydına not olarak düşer | B-1 | Bilgi İşlem |
| Ö-2 | **Kalıcı önlem:** Bekleyen yeniden başlatmanın yaşı otomatik denetlenir. Seçenek: `deploy-uat.sh` A6'da `/var/run/reboot-required`'ın yaşını yazar ve 7 günü aşarsa uyarır; runbook'a "güvenlik güncellemesi sonrası en geç 7 gün içinde yeniden başlatma" kuralı yazılır; kuralın betikte bulunması CI'da denetlenir. Kurulum seyrekleşirse sunucuda zamanlanmış bir denetim gerekir | B-1 | Bilgi İşlem |
| Ö-3 | Bilgi kayıt defterine BK-34 (**bu PR'da uygulandı**) | B-2 | Bilgi İşlem |
| Ö-4 | Öğe listesinde KÖ-14a'ya `.githooks/` (commit mesajı kancası) eklenir (**bu PR'da uygulandı**, 1.15) | D-17 | Bilgi İşlem |

---

## 5. Gözlemler

- **G-1:** Ölçüm imajları (`node:24-alpine`, `axllent/mailpit:v1.27`) 18.11'den beri sunucuda. Saklama kuralı (#450) bunları kapsamıyor; bir sonraki kurulumda silinebilir.
- **G-2:** `VERSION` dosyası `v0.3.0-rc.1` yazıyor. Kabul etiketi yeniden kurulum olmadan konduğu için doğaldır (`KR-097`, dağıtım kaydı notu); commit aynı.
- **G-3:** `main`, UAT'deki yapıdan 22 commit ileride ve bunların bir kısmı güvenlik yükseltmesi (#473: react-router, istemci tarafında tetiklenmiyor). Bir sonraki UAT kurulumu, T2'nin ilk kurulumu beklenmeden yapılabilir.
- **G-4:** Masaüstündeki `T3_Kabul_IK_Inceleme` klasörü BK-23'e göre silinebilir; silme kararı Doğuş Uçanok'ta.

---

## 6. Bir sonraki denetimde

Aşağıdaki komutlar hiçbir şeyi değiştirmez:

```bash
ls -la /opt/dsg-hrms/secrets                                   # yalnızca .env.uat beklenir
stat -c %y /var/run/reboot-required 2>/dev/null; uptime -s     # B-1: bekleyen yeniden başlatmanın yaşı
df -h /; docker system df                                      # disk ve imaj payı (#450)
grep -E '^renew_hook' /etc/letsencrypt/renewal/*.conf          # D-11: 30.01.2027 yenilemesinden sonra
diff <(cut -f1-4 /opt/dsg-hrms/deployments.log) <(…depodaki tablo…)   # Dağıtan dahil (#451)
```

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-12-09 | 1.0 | İlk sürüm (#485, C2) | Bilgi İşlem |
