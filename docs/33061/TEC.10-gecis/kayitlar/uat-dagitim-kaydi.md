# UAT Dağıtım Kaydı

**Belge kimliği:** TEC.10-KYT-UAT
**Süreç:** TEC.10 — Geçiş, MAN.5 — Konfigürasyon Yönetimi
**Ortam:** UAT — https://insankaynaklaritest.duzen.com.tr

UAT'ye yapılan her dağıtım bu tabloya bir satır olarak yazılır. Satırı `docker/deploy-uat.sh`
doğrulama geçtikten sonra ekler; satır PR ile commit edilir. Aynı bilgi sunucuda
`/opt/dsg-hrms/deployments.log` dosyasında da tutulur (runbook §3.5).

- **Sürüm:** `git describe --tags --always` çıktısı. Etiketli commit'te etiketin kendisidir (örn. `v0.2.0-rc.1`). Etiketsiz commit'te en yakın etiket, uzaklık ve kısa SHA'dır (örn. `v0.1.0-74-g89a027c`).
- **Zaman:** UTC.
- **Dağıtan:** Betik `HRMS_DEPLOYER` değişkenini, yoksa git kullanıcı adını yazar; sunucudaki kayıtla aynıdır (#451). 19.11.2026'dan önceki satırlarda depodaki değer elle düzeltilmişti; sunucudakiyle farkı `v0.3.0-rc.1` konfigürasyon denetiminde (D-02) kayıtlıdır. Geçmiş satırlar değiştirilmez.
- **A6:** Kurulum sonrası kısa kontrolün sonucu; betik 14.11.2026'dan (#391) itibaren her kurulumda yazar. Önceki satırlarda "—": A6 elle ve yalnızca adaylarda yapılıyordu (`KR-110`). Sürüme eklenen "(dal)", `main`'in atası olmayan bir commit'in bilerek kurulduğunu gösterir (`ALLOW_NON_MAIN=1`).
- **"(doğrulama)":** Kurulum yapılmadı; sunucuda elle bir işlemden sonra `docker/verify-uat.sh --record` çalıştı (runbook §4.1, 10.12.2026'dan beri, #490). A6 sütununun başında işlem yazılıdır. 09.12.2026'daki "(yeniden başlatma)" satırı bu komuttan önce elle yazıldı.

> **Kayıt öncesi:** Bu kayıt 04.10.2026'da başladı (#125). Bilinen son dağıtım `2d79f01`'dir
> (#141, 04.10.2026). O tarihe kadarki dağıtımlar etiketsizdi ve commit kaydı tutulmadı.

> **`v0.2.0` (13.10.2026):** Kabul edilen sürümün etiketi `149f6ee`'dedir, yani
> `v0.2.0-rc.5` ile aynı commit. UAT'ye yeniden kurulum yapılmadı; 12.10.2026 19:51 UTC
> kurulumu geçerlidir (`KR-097`, `KR-105`). Dağıtım betiği satırı yeniden kurulumda yazar;
> bu not elle eklendi (#218).

> **`e488898` (21.10.2026):** PR #258'in dal commit'idir; `main`'in atası değildir. Kodu (`src`, `docker`)
> birleşen `f312510` ile birebir aynıdır. Dağıtım betiği dağıtılan commit'in `main`'de olduğunu
> denetlemiyordu (T1 denetimi YB-04, #391).
>
> **`44731d7` (16.11.2026):** İK ön denemesi için `main` kuruldu (#399). İlk çalıştırma kurulumu
> tamamladı, ancak doğrulamada `/health/ready`'yi tek denemede istedi, `502` aldı ve satırı yazmadan
> durdu; API bir saniye sonra sağlıklıydı (#430). Betik yeniden çalıştırıldı (şema aynı, kopya
> alınmadı); tablodaki satır ikinci çalıştırmanındır. Kurulum öncesi kopya ilk çalıştırmada alındı.
>
> **`1eaee8f` (17.11.2026):** Prova bulgularının UAT'de yeniden denenmesi için `main` kuruldu
> (#399; #432 dâhil). Şema değiştiği için kurulum öncesi kopya alındı; kurulumdan sonraki ilk
> senkronizasyon görevlendirme dönemlerini LOGO geçmişiyle eşitledi. Sayım yerel ortamla aynı:
> 2.283 dönem, tarihçesi işe giriş tarihinden başlamayan sicil 0, ikinci çalışmada değişen sicil 0.
> Kopya, doğrulamadan sonra silindi (`KR-144`). **Kurulum, `main` CI'ı kırmızıyken
> yapıldı:** `1eaee8f`'nin CI'ı kurulumdan üç dakika önce ön yüz bağımlılık kapısında düşmüştü
> (yamasız `picomatch` açığı; kodun testleri PR'da geçmişti). Betik CI sonucuna bakmıyordu; artık
> bakıyor (#434, `KR-150`).
>
> **`v0.3.0-rc.1` (18.11.2026):** T1'in ilk kabul adayı, etiketten kuruldu (#399).
> - **İlk çalıştırma (15:04 UTC):** Kurulum tamamlandı, ama betik A6'da kapsayıcı sağlığını tek denemede okudu ve "health: starting" görüp satırı yazmadan durdu (#441). Betik yeniden çalıştırıldı; kapsayıcılar yeniden oluşturulmadı ve A6 geçti. 15:05 satırı ikinci çalıştırmanındır.
> - **Canlı geri dönüş provası (A6.1):** 19:01 satırı. Geri dönüş doğrulandı, ama betik kayıt adımında mesajsız durdu (#444). Satır betikteki komutlarla elle yazıldı.
> - **Yeniden kurulum:** 19:05 satırı. Etiketin kaynağı, `main`'deki düzeltilmiş kurulum betiğiyle (#441) kuruldu; A6 yeniden oluşturulan kapsayıcılarla geçti.
> - Ayrıntı: [`2026-11-18-uat-geri-donus-sinamasi.md`](2026-11-18-uat-geri-donus-sinamasi.md).
>
> **`v0.3.0` (08.12.2026):** Kabul edilen sürümün etiketi `42d62bf`'dedir, yani
> `v0.3.0-rc.1` ile aynı commit (`KR-097`, `KR-153`). UAT'ye yeniden kurulum yapılmadı;
> 18.11.2026 19:05 UTC kurulumu geçerlidir. 07.12.2026'de API kapsayıcısı izin listesi için
> `up -d` ile yeniden oluşturuldu; imaj ve commit değişmedi (#475). Dağıtım betiği satırı
> yeniden kurulumda yazar; bu not elle eklendi (#481).
>
> **Yeniden başlatma (09.12.2026):** Bekleyen güvenlik güncellemeleri için sunucu mesai dışında,
> kullanıcı onayıyla yeniden başlatıldı (#490, konfigürasyon denetimi D-14). Kurulum yapılmadı;
> imaj ve commit değişmedi (`42d62bf`).
> - **Önce:** çekirdek `7.0.0-43`, açık kalma 13.11.2026 23:39'dan beri; `/var/run/reboot-required` 09.12 06:09 tarihli (çekirdek, `linux-base`, `libc6`, `dbus`).
> - **Sonra:** çekirdek `7.0.0-48`, `reboot-required` yok; üç kapsayıcı `unless-stopped` ile kendiliğinden kalktı, yeniden başlama sayısı 0.
> - **A6:** Betikteki komutlar elle çalıştırıldı (A6'nın kurulumdan bağımsız komutu henüz yok, #490). Kapsayıcı imajlarının OCI etiketi `42d62bf`; web `200`.
> - **İzin listesi (#477):** ortam dosyasındaki ve çalışan kapsayıcıdaki liste aynı (37 adres). Dosyadaki değer tek tırnak içindedir, Compose tırnağı atar. Bu nedenle ham özetler farklı çıkar; karşılaştırma tırnak, boşluk ve büyük-küçük harf ayıklandıktan sonra yapılır.
> - Satır betikle değil, elle yazıldı; sunucudaki kayda da aynı satır eklendi.
>
> **Notlar tablonun üstündedir:** betik satırı dosyanın sonuna ekler; tablonun altına yazılan not
> tabloyu böler (T1 denetimi A-16, YB-05).

| Zaman (UTC) | Sürüm | Commit | Dağıtan | A6 |
|---|---|---|---|---|
| 2026-10-04T18:47:00Z | v0.2.0-rc.1 | `6cfeef0` | Doğuş Uçanok | — |
| 2026-10-04T20:04:34Z | v0.2.0-rc.2 | `69bafad` | Doğuş Uçanok | — |
| 2026-10-10T13:02:28Z | v0.2.0-rc.3 | `fa3e194` | Doğuş Uçanok | — |
| 2026-10-10T21:56:02Z | v0.2.0-rc.4 | `353eae7` | Doğuş Uçanok | — |
| 2026-10-12T19:51:46Z | v0.2.0-rc.5 | `149f6ee` | Doğuş Uçanok | — |
| 2026-10-21T11:33:58Z | v0.2.0-27-ge488898 | `e488898` | Doğuş Uçanok | — |
| 2026-11-09T21:26:10Z | v0.2.0-89-g6dbe9d5 | `6dbe9d5` | Claude (Doğuş Uçanok onayıyla) | — |
| 2026-11-16T20:25:50Z | v0.2.0-111-g44731d7 | `44731d7` | Claude (Doğuş Uçanok onayıyla) | A6 ✓ sağlık 3/3, migration `20261116160451`, port 22/80/443, sır dizini, günlük 0 hata |
| 2026-11-17T20:07:32Z | v0.2.0-113-g1eaee8f | `1eaee8f` | Claude (Doğuş Uçanok onayıyla) | A6 ✓ sağlık 3/3, migration `20261117160540`, port 22/80/443, sır dizini, günlük 0 hata; kurulum öncesi kopya `yedek-20261117T200719Z-v0.2.0-111-g44731d7.sql.gz` |
| 2026-11-18T15:05:32Z | v0.3.0-rc.1 | `42d62bf` | Claude (Doğuş Uçanok onayıyla) | A6 ✓ sağlık 3/3, migration `20261117160540`, port 22/80/443, sır dizini, günlük 0 hata |
| 2026-11-18T19:01:14Z | v0.2.0-113-g1eaee8f (geri dönüş) | `1eaee8f` | Claude (Doğuş Uçanok onayıyla) | geri dönüş provası (A6.1); migration `20261117160540`; satır elle yazıldı, betik kayıt adımında durdu (#444) |
| 2026-11-18T19:05:07Z | v0.3.0-rc.1 | `42d62bf` | Claude (Doğuş Uçanok onayıyla) | A6.1 provasından sonra etiketten yeniden kurulum; A6 ✓ sağlık 3/3, migration `20261117160540`, port 22/80/443, sır dizini, günlük 0 hata |
| 2026-12-09T18:49:16Z | v0.3.0-rc.1 (yeniden başlatma) | `42d62bf` | Claude (Doğuş Uçanok onayıyla) | yeniden başlatma, kurulum yok; A6 ✓ sağlık 3/3, migration `20261117160540`, port 22/80/443, sır dizini, günlük 0 hata, disk %18 |
| 2026-12-10T13:05:08Z | v0.3.0-rc.1 (doğrulama) | `42d62bf` | Claude (Doğuş Uçanok onayıyla) | yenileme yapılandırmasına renew_hook eklendi (#490); kurulum yok; A6 ✓ sağlık 3/3, migration `20261117160540`, port 22/80/443, sır dizini, günlük 0 hata, izin listesi 37, sertifika (01.03.2027), disk %18 |
