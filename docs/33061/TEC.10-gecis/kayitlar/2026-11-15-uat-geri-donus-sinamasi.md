# UAT Geri Dönüş Yordamı Sınaması

**Belge kimliği:** TEC.10-KYT-2026-11-15
**Süreç:** TEC.10 — Geçiş
**Tarih:** 2026-11-15 (sınama 14.11.2026 20:55 UTC)
**Kaynak:** T1 geliştirme sonu denetimi, bulgu YB-03; #394; yordam runbook §3.6, `KR-144`

---

## 1. Amaç

Runbook §3.6'daki geri dönüş yordamının, canlı UAT'yi değiştirmeden sınanabilen iki kısmını
kanıtlamak:

- Kurulum öncesi kopyadan veritabanı geri yüklenebiliyor mu?
- Geri dönüş betiği doğru sürümü buluyor ve şema ileride olduğunda duruyor mu?

## 2. Veritabanı kopyasından geri yükleme

Sunucuda tek seferlik bir betikle yapıldı. Kişisel veri ekrana yazılmadı; yalnızca sayılar
alındı.

| Adım | Sonuç |
|---|---|
| Canlı veritabanının kopyası (`pg_dump`, `umask 077`) | `yedek-20261114T205502Z-sinama.sql.gz`, izin 600, 14,7 MB, 2 sn |
| Geçici kapsayıcı | `postgres:17-alpine`, `--network none`, port yayımlanmadı, rastgele parola |
| Geri yükleme (`ON_ERROR_STOP`) | Hatasız, 2 sn |
| Tablo bazında satır sayısı | 36 tablonun **36**'sı aynı; toplam 63.752 satır, canlı ve kopya eşit |
| Son migration | `20261108164933_SystemEncryptionPermission`, canlı ve kopya aynı |
| Çalışma rolünün yetkileri | Kopyada 134 tablo yetkisi satırı; `pg_dump` yetkileri taşır |
| Şifreli kan grubu | Kopyada 153 değer (BK-29 sayısıyla aynı); anahtarlar kopyada yok, sır dosyasında |
| Temizlik | Geçici kapsayıcı 0, kopya dosyası 0, sahipsiz birim 0 |

## 3. Geri dönüş betiği, kuru çalıştırma

`./docker/rollback-uat.sh <sürüm> --kuru` denetimleri yapar, planı yazar, değişiklik yapmaz.

| Durum | Beklenen | Sonuç |
|---|---|---|
| `v0.2.0-89-g6dbe9d5` (çalışan sürüm, aynı şema) | Commit ve son migration bulunur, plan yazılır | ✅ |
| `v0.2.0-rc.5` (T3 adayı; şema T1'de ilerledi), kopya yok | Durur: "şema ileride, `--veritabani` gerekir" | ✅ |
| `v9.9.9` (sunucuda yok) | Durur: "imaj yok" | ✅ |

## 4. Sınanmayan

- **Canlı geri dönüş:** İmajların yeniden etiketlenmesi ve yığının eski sürümle başlatılması canlı UAT'yi değiştirir; bu sınamada yapılmadı.
- **Kopyadan canlı geri yükleme:** Aynı nedenle yapılmadı; veritabanı kısmı geçici kapsayıcıda sınandı (§2).
- **Öneri:** Canlı geri dönüş, `v0.3.0-rc.1` kurulumundan hemen sonra sınanır (#399). Önce aynı şemadaki önceki sürüme dönülür, sonra `rc.1` yeniden kurulur. Şema değişmediği için kopya gerekmez. Bir kurulum penceresi içinde biter.

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-11-15 | 1.0 | İlk kayıt (#394) | Bilgi İşlem |
