# UAT Canlı Geri Dönüş Provası

**Belge kimliği:** TEC.10-KYT-2026-11-18
**Süreç:** TEC.10 — Geçiş
**Tarih:** 2026-11-18 (prova 18:59–19:05 UTC)
**Kaynak:** Sürüm kontrol listesi A6.1; #399 (`v0.3.0-rc.1`, T1'in ilk kabul adayı); 15.11.2026 sınaması §4 önerisi
**Onay:** Doğuş Uçanok (UAT kurulumu ve prova, 18.11.2026)

---

## 1. Amaç

15.11.2026 sınamasında canlı UAT'yi değiştirdiği için yapılamayan adımı kanıtlamak:
- geri dönüş betiği yığını önceki sürümle gerçekten başlatıyor mu?
- doğrulamayı geçiyor mu?
- kaydı yazıyor mu?
- aday ardından yeniden kurulabiliyor mu?

## 2. Başlangıç durumu

| | Değer |
|---|---|
| Çalışan sürüm | `v0.3.0-rc.1` (`42d62bf`), 15:05 UTC kurulumu, A6 geçmiş |
| Dönülecek sürüm | `v0.2.0-113-g1eaee8f` (`1eaee8f`); imajlar sunucuda |
| Şema | İki sürümde de son migration `20261117160540_T1AssignmentMirror`. Kopya gerekmez |
| Kod farkı | `1eaee8f` ile `42d62bf` arasında `src` değişmedi. `docker`'da yalnızca `deploy-uat.sh` değişti (#436, kurulum öncesi CI denetimi). Gerisi belgeler ve CI |
| Betikler | `main` (`94b8ec1`) üzerindeki `rollback-uat.sh` ve `deploy-uat.sh`; #441 düzeltmesi (kapsayıcı sağlığını bekleme) dahil |

Not: Aday etiketteki betikle değil, `main`'deki düzeltilmiş betikle yeniden kuruldu. Betik
etiketin kaynağını (`git archive HEAD`, etiket çıkışında) kurar. Fark yalnızca A6'daki bekleme
döngüsüdür (#441). Etiketteki betik, yeniden oluşturulan kapsayıcılarda yanlış hata verirdi.

## 3. Adımlar

| # | Adım | Başlangıç (UTC) | Süre | Sonuç |
|---|---|---|---|---|
| 1 | `rollback-uat.sh v0.2.0-113-g1eaee8f --kuru` | 19:00:53 | 1,8 sn | ✅ Commit ve son migration bulundu (veritabanı ile aynı); plan yazıldı, değişiklik yok |
| 2 | `rollback-uat.sh v0.2.0-113-g1eaee8f` | 19:01:04 | 9,9 sn | ⚠️ Geri dönüş ve doğrulama ✅, kayıt adımı ❌ (§4) |
| 3 | Kayıt adımı elle (betikteki komutlar) | 19:01:14 | — | ✅ Sunucuda `deployments.log` satırı ve `VERSION`; depoda "(geri dönüş)" satırı |
| 4 | `deploy-uat.sh` (etiket `v0.3.0-rc.1`) | 19:01:56 | 3 dk 12 sn | ✅ A6: sağlık 3/3, migration `20261117160540`, port 22/80/443, sır dizini, günlük 0 hata |

Geri dönüşteki doğrulama (adım 2):

| Kontrol | Sonuç |
|---|---|
| `/health/ready` | `Healthy` |
| api ve web'in çalıştırdığı commit | `1eaee8f` (imaj etiketi `org.opencontainers.image.revision`) |
| Kapsayıcı sağlığı | 3/3 `healthy` (#441 bekleme döngüsüyle) |

Kesinti:
- Geri dönüşte api ve web yeniden oluşturuldu; hizmet yaklaşık 10 saniye kesildi.
- Yeniden kurulumda kesinti yalnızca kapsayıcıların yeniden oluşturulduğu süreydi. Bekleyen migration olmadığı için kurulum öncesi kopya alınmadı.
- Penceredeki toplam süre 4 dk 15 sn.

## 4. Bulgu: kopyasız geri dönüş kaydı yazamıyor (#444)

Betik doğrulamayı geçti ve "Geri donus kaydediliyor" başlığından hemen sonra mesajsız
`exit 1` ile çıktı. Sonuç:
- sunucuda `VERSION` hâlâ `v0.3.0-rc.1` gösteriyordu;
- kayıt satırları yazılmadı.

Neden: Not şöyle kuruluyor: `NOTE="…$([[ -n "$DUMP" ]] && echo …)"`. `--veritabani` verilmeyince
komut ikamesi 1 döner ve `set -e` atamada betiği durdurur. Aynı şemadaki **her** geri dönüş
kayıt yazamaz. Hata yalnızca kayıt adımında; geri dönüşün kendisi doğru çalıştı.

15.11.2026 sınamasında bu adım hiç çalışmadı (yalnızca `--kuru` ve geçici kapsayıcı). Kayıt
§4'te "sınanmayan" olarak yazılmıştı. Prova, yazılma amacına uygun olarak hatayı ilk çalıştırmada
buldu.

Düzeltme ve kalıcı denetim #444'te. `rollback-uat.sh` değişeceği için A6.1 bir sonraki kabul
adayında yeniden yapılır (kontrol listesi A6.1: "geri dönüş yordamı değiştikten sonraki ilk
adayda").

## 5. Sonuç

| Soru | Yanıt |
|---|---|
| Önceki sürüme dönülebiliyor mu? | ✅ 10 saniyede, doğrulamayla |
| Aday yeniden kurulabiliyor mu? | ✅ Etiketten, A6 geçti; #441 düzeltmesi yeniden oluşturulan kapsayıcılarla canlıda doğrulandı |
| Kayıt yazılıyor mu? | ❌ Kopyasız dönüşte hayır (#444); bu provada elle tamamlandı |
| Kopyadan canlı geri yükleme | Sınanmadı: şema aynıydı. Veritabanı kısmı 15.11.2026'da geçici kapsayıcıda sınandı. Şemanın ilerlediği bir adayda A6.1 bu yolu da çalıştırır |

Bitiş durumu:
- UAT `v0.3.0-rc.1` (`42d62bf`) çalıştırıyor; kapsayıcılar 3/3 `healthy`.
- `VERSION` doğru.
- Sunucuda kurulum öncesi kopya dosyası yok.

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-11-18 | 1.0 | İlk kayıt (#399, A6.1) | Bilgi İşlem |
