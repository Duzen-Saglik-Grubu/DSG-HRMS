# 33061 T1 Modül Sonu Süreç Denetimi — Bulgular C (TEC.8, TEC.9, TEC.10, TEC.11, TEC.13)

**Değerlendirme tarihi:** 2026-12-09
**Son güncelleme:** 2026-12-09
**Dönem:** T1 geliştirme sonu denetiminden (12.11.2026, `main` @ `388da21`) bugüne (`main` @ `a6ae09b`). 48 commit, 48 birleşen PR (#396–#482). Bu dönemde #386–#395 düzeltici işleri yapıldı; T1 doğrulama raporu ve G2 (15.11), Bilgi İşlem provası (15.11) ve İK ön denemesi (17.11) yapıldı; kabul adayı `v0.3.0-rc.1` (`42d62bf`) 18.11'de etiketlendi, UAT'ye kuruldu ve canlı geri dönüş provası yapıldı. Kabul oturumu iki kez ertelendi (`KR-151`, `KR-152`). TLS 01.12'de yenilendi. İK, T1'i 08.12.2026'da kabul etti (`KR-153`); `v0.3.0` = `42d62bf`.
**Dayanak:** TS ISO/IEC TS 33061 Madde 5.5.9–5.5.12 ve 5.5.14 (çıktılar, BP'ler, bilgi öğeleri) · TS ISO/IEC 33020 Madde 5.2.4 (PA 1.1, PA 2.1 a–g, PA 2.2 a–e) ve 5.3 (ölçek) · `docs/33061/00-OLGUNLUK-SEVIYESI-KRITERLERI.md`
**Yöntem:** Salt okuma. Depo (`git log/show/tag/diff`), GitHub issue, PR ve Actions kayıtları, Dependabot uyarıları (`gh`, yalnız okuma). UAT sunucusuna bağlanılmadı; UAT durumu depodaki kayıtlardan okundu (dağıtım kaydı, geri dönüş sınamaları, #386, #475, #477). UAT'nin bugünkü hâli için `MAN.5-konfigurasyon-yonetimi/raporlar/2026-12-09-t1-konfigurasyon-denetimi.md` (konfigürasyon denetimi 2026-12-09) esas alınır. LOGO'ya bağlanılmadı; sır dosyası ve kişisel veri okunmadı. Sayılar komutla hesaplandı (§5.1). "Planlandı / yapılacak" ve bu denetimin PR'ında üretilen belgeler kanıt sayılmadı. Ölçek: N/P/L/F (+/− yalnızca bant içi konumu gösterir).
**Bilinen durumlar:** (1) T1 kabul edildi; 12.11'de "bekliyor" sayılan modül sonu çıktıları bu kez **var mı, kabul edilen sürümü kapsıyor mu** diye değerlendirildi. (2) İmzalar `KR-107` gereği proje sonunda; bu, bilinen durumdur ve tek başına bulgu sayılmadı. (3) Bu ek kişisel veri içermez; kişiler rol adıyla anılır. (4) C numaraları yenidir. 12.11 Ek C bulgularına "12.11 YB-xx", 12.11 ana rapor bulgularına "M-xx" diye atıf yapılır.

---

## 0. Özet tablo

| Süreç | PA 1.1 | PA 2.1 | PA 2.2 | Seviye | 12.11 (1.1/2.1/2.2 → Seviye) | Değişim | Ana engel |
|---|---|---|---|---|---|---|---|
| TEC.8 Entegrasyon | **L+** | **L** | **L−** | 1 | L+ / L / L → 1 | 2.2 ↓ | T1 entegrasyon raporu kabul edilen sürümü kapsamıyor (T3'teki bulgunun tekrarı); YAKLAŞIM §2 yine bayat |
| TEC.9 Doğrulama | **F−** | **L+** | **L+** | **2** | L+ / L+ / L → 1 | 1.1 ↑, 2.2 ↑ | Seviye 2'nin altında engel yok; performans raporu taslak numarasında, sınıf düzeltmesi zayıf (C-03) |
| TEC.10 Geçiş | **L+** | **L+** | **L+** | 1 | L+ / L / L → 1 | 2.1 ↑, 2.2 ↑ | Betik kusurları canlıda bulunuyor; çalışan yapılandırma ile dosya ikinci kez ayrıştı |
| TEC.11 Geçerleme | **F−** | **L+** | **L** | **2** | L+ / L / L → 1 | 1.1 ↑, 2.1 ↑ | Kabul edilen sürümdeki bilinen düzeltmeler değerlendirilmedi (C-02); imza ve teyit sınırı |
| TEC.13 Bakım | **L+** | **L** | **L** | 1 | L / L− / L− → 1 | üçü ↑ | Hedef çözüm süresi yok; `main` izlemesinin sınırları (C-06); sınıf yerine madde düzeltmesi (C-03) |

> **Genel tablo:** T1, T3'ten sonra ikinci kez kabul döngüsünü baştan sona işletti. #209'un
> kuralı **TEC.9'da tam işledi**: doğrulama raporu kabul adayına bağlandı (2.0–2.2), G2
> yeniden kaydedildi, üç KPÖ adayda yeniden ölçüldü ve CI kanıt özeti etiketten hemen
> üretildi. Bu yüzden TEC.9'un PA 1.1'i ilk kez F bandına girdi. TEC.11 de kabul planından
> kabul raporuna kadar her çıktıyı üretti. İki süreç kurala göre **Seviye 2**'de. Bu bir öz
> değerlendirmedir; ana rapor bağımsız teyit olmadan beyan etmemelidir.
> **Aynı kural TEC.8'de işlemedi.** T1 entegrasyon raporu `6dbe9d5`'te kaldı; bu, 13.10'da
> T3 için bulunan eksikliğin (13.10 YB-07) aynısıdır. Kök neden aynı: kural YAKLAŞIM'da yazılı,
> ama sürüm kontrol listesinde adımı yok (C-01). Dönemin ikinci örüntüsü şu: hata kayıtları
> neden yakalanmadığını dürüstçe yazıyor ("aynı sınıf #357'de görüldü, yalnızca o ekran
> düzeltildi"), ama önlem yine o maddeyle sınırlı kalıyor (C-03).

---

## 1. TEC.8 — Entegrasyon

### 1.1 Çıktılar

| # | Çıktı (kısa) | Kanıt (12.11 sonrası) | 12.11 | 09.12 |
|---|---|---|---|---|
| a | Entegrasyon kısıtları | YAKLAŞIM 1.2 (14.11, #392) §2 LOGO satırını T1'e göre düzeltti: "T1 beş tablo daha okur". İki gün sonra #425 (16.11) altıncı tabloyu (`LH_001_ASSIGN`) ekledi; SYG-PERS 0.34 "altı tablo" diyor, YAKLAŞIM §2 hâlâ "beş" | L+ | **L+** |
| b | Yaklaşım ve kontrol noktaları | Dört kontrol noktası ve §3.5 değişmedi. §3.5 "rapor kabul edilen sürümü kapsar; ara adayla bırakılmaz" | F | **F** |
| c | Destekleyici sistemler | Uçtan uca 22 senaryo; gerçek SQL Server'da LOGO yazma reddi testi (`LogoReadOnlyAccessTests`); örnek ortam dosyalarının compose ile CI karşılaştırması (#391) | F | **F** |
| d | Sistem entegre edildi | UAT'de `v0.3.0-rc.1` (`42d62bf`), 18.11 19:05 UTC'den beri (dağıtım kaydı); 07.12'de çalışan imajın commit'i yeniden doğrulandı (#475; kabul raporu §2) | F | **F** |
| e | Öğeler arası arayüzler sınandı | Kabul adayının CI'ı (44327567402): backend 1.331/1.331, ön yüz 386/386, uçtan uca 22/22; API sözleşme denetimi başarılı | F | **F** |
| f | Dış çevreyle arayüzler sınandı | `deploy-uat.sh` A6, `/health/ready`, `/health/sync`, `/health/notifications`'ı her kurulumda bekleyerek sınıyor ve sonucu kayda yazıyor (#391; 12.11 YB-10 giderildi). Dönemdeki dört kurulumun dördünde A6 satırı var. **Ama** sağlık ucu, çalışan izin listesinin ortam dosyasından ayrışmasını göstermiyor; 07.12'de ayrışma ancak elle karşılaştırmayla bulundu (#477; C-04) | L+ | **F−** |
| g | Sonuçlar ve anomaliler | T1 entegrasyon raporu 1.0 (15.11) `6dbe9d5`'i kapsıyor. Rapor "`v0.3.0-rc.1` kurulup kabul edildiğinde §1 ve §5 güncellenir (#399)" diyor; dosyanın tek commit'i `6b52f61` (15.11). #399 20.11'de kapandı, güncelleme yapılmadı. 15.11'den sonraki dış arayüz anomalileri raporda yok: #422 (SMTP kesintisinde uyarı e-postası kayboluyor), #423 ve #477 (izin listesi), TLS yenilemesinde dağıtım kancasının silinmesi (#386) ve altıncı LOGO tablosu (C-01) | L | **L−** |
| h | Entegre öğelerin izlenebilirliği | `deploy-uat.sh` artık "commit `origin/main`'in atası mı" ve "CI başarılı mı" diye denetliyor (`git merge-base --is-ancestor`; `KR-150`). `e488898` notu dağıtım kaydında (12.11 YB-04 giderildi) | L+ | **F** |

**PA 1.1 = L+** (12.11: L+). Altı çıktı F. (g)'deki gerileme ve (a)'nın tekrar bayatlaması F'yi engelliyor.

### 1.2 Temel uygulamalar
- **BP1 Hazırlık:** Strateji yazılı. BP1.5 (kısıtların gereksinime işlenmesi) SYG-PERS'te güncel, YAKLAŞIM'da değil.
- **BP2 Entegrasyon:** Her PR'da sürekli. #425 ile gelen yeni LOGO tablosu şema denetimine ve `LogoFieldScopeTests`'e girdi ✔.
- **BP3 Sonuçlar:** Anomaliler issue'da. Kabul edilen sürüm için rapor yok (C-01).

### 1.3 PA 2.1 / PA 2.2 boşlukları
- **2.1(a)** Rapor güncellemesi #399'a bırakıldı. #399'un "yapılacaklar" listesinde ve sürüm kontrol listesinde adımı yoktu. İş, sahibi belli olmadan kapandı.
- **2.1(c)** Dağıtım sonrası canlı denetim artık otomatik ✔ (#391).
- **2.2(c)** YAKLAŞIM §2 iki gün içinde yeniden bayatladı. 12.11 YB-06'nın düzeltmesi maddeyi kapattı; tetikleyiciyi (SYG §2.3 değişince YAKLAŞIM §2 de değişir) bağlamadı (M-08 tekrarı).
- **2.2(d)** Raporun kendi "güncellenir" sözü izlenmedi. Düzeltici iş izleme kuralı (#217) issue'ları izliyor, belgelerdeki vaatleri izlemiyor.

### 1.4 12.11'e göre değişim

| 12.11 bulgusu / işi | Durum |
|---|---|
| YB-01 T1 entegrasyon raporu planlanmadı | ⚠️ #397 ile yazıldı (1.0); kabul edilen sürüme bağlanmadı (C-01) |
| YB-06 YAKLAŞIM §2 LOGO satırı | ⚠️ #392 düzeltti; #425 ile yeniden bayat |
| YB-10 dağıtım sonrası canlı denetim kaydı | ✅ #391: A6, üç sağlık ucunu bekleyerek sınıyor; 4/4 kurulumda kayıtlı |
| YB-04 `main` dışı commit | ✅ #391: ata denetimi; `ALLOW_NON_MAIN=1` kayda "(dal)" yazar |

---

## 2. TEC.9 — Doğrulama

### 2.1 Çıktılar

| # | Çıktı (kısa) | Kanıt (12.11 sonrası) | 12.11 | 09.12 |
|---|---|---|---|---|
| a | Doğrulama kısıtları | YAKLAŞIM 1.4: §2.2 madde 4 (G2'den sonraki değişiklik rapora; G2 aday için yeniden) T1'de uygulandı | F | **F** |
| b | Destekleyici sistemler | Yük betikleri depoda (`tools/load-test/`, #397; 12.11 YB-11 giderildi). Sunucu yollarındaki README kusuru ilk kullanımda bulundu (#446) ve belge kuralı 8 eklendi | L+ | **F** |
| c | Sistem doğrulandı | Doğrulama raporu 2.2: **80/80** SYG (75 test, 4 analiz, 1 inceleme). SYG-PERS-056 testli (`ManagerFilterAbsenceTests`; 12.11 YB-12). SYG-PERS-065 kabul oturumunda 5/5 uygun (§4.4). `git diff 104948f 42d62bf -- src docker .github` boş (bu denetimde yinelendi) | L+ | **F** |
| d | Düzeltici faaliyet verisi | G2'den sonra bulunan üç hata (#419, #422, #423) ve bir kanıt eksikliği (#420) raporun §4.2 ve §6'sında. Elle açılan 10 `[HATA]` kaydının 10'unda "neden yakalanmadı" yazılı (§5.1) | L+ | **F−** |
| e | Nesnel kanıt | Kabul adayının CI kanıt özeti, çalışma bittikten (14:54:57 UTC) bir dakika sonra üretildi (`2026-11-18-v0.3.0-rc.1-ci-kanit-ozeti.md`; kontrol listesi A7). Ara yapılar için de iki özet var (`18b7611`, `104948f`) | L+ | **F** |
| f | Sonuçlar ve anomaliler | Rapor 2.0, 15–16.11 hatalarını "neden yakalanmadı" ve önlemiyle tabloya aldı. G2 kararı koşullu verildi (KPÖ yeniden ölçümü) ve koşulun sonucu 2.1'de kayıtlı | L+ | **F** |
| g | İzlenebilirlik | PG → SYG → test CI'da; geri yön kapsamı izin ve uç noktaya genişledi (#395). **Sınır:** #420, denetimin bir SYG'yi anan testin varlığını aradığını, kabul kriterinin her ögesini sınamadığını gösterdi; iki "Geçti" dar kanıta dayanıyordu (031, 028). Prova öncesi plan–kod karşılaştırmasında bulundu | L+ | **F−** |

**PA 1.1 = F−** (12.11: L+). Yedi çıktının yedisi var ve **kabul edilen sürümü kapsıyor**. Bant içi konum (−): #420 türü dar kanıt CI'da değil, elle bulundu; performans raporu taslak numarasında.

**#209'un T1'de sınanması (TEC.9 tarafı):**

| Kabul kanıtı | Kapsadığı yapı | Kabul edilen `42d62bf` ile ilişkisi |
|---|---|---|
| Doğrulama raporu 2.0–2.2, G2 yeniden kaydı | `104948f` | `src`, `docker`, `.github` farkı boş; yalnız belgeler (A1 sürüm hazırlığı) |
| CI kanıt özeti | `42d62bf` | Etiketin kendisi |
| KPÖ-PERS-1, 2, 5 | `v0.3.0-rc.1` imajları, 18.11 | Etiketin kendisi |
| KPÖ-PERS-3 | `1eaee8f` kurulumu, 46 çalışma | Üretim kodu aynı (rapor §1.2) |
| SYG-PERS-065 | Kabul oturumu, 08.12 | UAT'de `42d62bf` |

Sonuç: **TEC.9 için etkili.** T3'te rapor `rc.2`'de kalmıştı; T1'de aday değişmeden önce rapor ve G2 güncellendi ve tutarlılık `git diff` ile gösterildi.

**CI ölçeğinin değişimi** (`388da21` → `42d62bf`): backend testleri 1.253 → 1.331; ön yüz 382 → 386; uçtan uca 22 → 22.

### 2.2 Temel uygulamalar
- **BP1.3–1.4 Yöntem:** KPÖ yeniden ölçümü ayrı sentetik yığında, aday imajlarıyla, aynı yükle yapıldı; fark "iyileşme" diye yorumlanmadı ✔.
- **BP2 Doğrulama:** Prova öncesi plan–kod–gereksinim karşılaştırması (#399) iki gereksinimde dar kanıtı (#420) ve bir ürün hatasını (#419) buldu ✔.
- **BP3.3 Mutabakat (G2):** İki kez kaydedildi (15.11, 18.11); kararı veren Bilgi İşlem, PR onayıyla (`KR-096`).
- **BP3.5 Baseline:** `v0.3.0` = `42d62bf`; rapor bu commit'e bağlı ✔.

### 2.3 PA 2.1 / PA 2.2 boşlukları
- **2.1(a)** G2 için ölçüt, tarih ve koşul yazılı ve izlendi ✔.
- **2.1(f)** G2 kararı Bilgi İşlem'de; İK'nın doğrulama sonucuna erişimi kabul oturumundaki kanıt gösterimiyle (PKG-07 performans) ✔.
- **2.2(c)** Performans ölçüm raporu kabul edilen sürümde hâlâ **0.5** (taslak numarası). 12.11 Ek C §2.3 "kabulden önce 1.0'a bağlanmalı" demişti (C-08).
- **2.2(d)** Kanıt yeterliliği denetimi varlığa dayanıyor (#420). Elle yapılan plan–kod karşılaştırması bunu telafi etti; otomatik değil.

### 2.4 12.11'e göre değişim

| 12.11 bulgusu / işi | Durum |
|---|---|
| YB-01 doğrulama raporu ve G2 planlanmadı | ✅ #388 → #397, #399: rapor 1.0–2.2, G2 iki kez |
| YB-11 yük betikleri depoda değil | ✅ #397 (`tools/load-test/`); #446 sunucu yolu düzeltmesi |
| YB-12 SYG-PERS-056 ve 065 | ✅ 056 testli; 065 inceleme satırı ve kabul oturumu 5/5 |
| Performans raporu 1.0 (12.11 §2.3) | ❌ 0.5 (C-08) |

---

## 3. TEC.10 — Geçiş

### 3.1 Çıktılar

| # | Çıktı (kısa) | Kanıt (12.11 sonrası) | 12.11 | 09.12 |
|---|---|---|---|---|
| a | Geçiş kısıtları | `KR-142` (ara kurulum `main` atasından), `KR-144` (kurulum öncesi kopya, geri dönüş), `KR-150` (yalnız CI'ı başarılı commit) | F | **F** |
| b | Destekleyici sistemler | Geri dönüş betiği (`rollback-uat.sh`, runbook §3.6); disk koruması ve imaj saklama kuralı (#450); TLS 01.12'de yenilendi (bitiş 01.03.2027). **Sapma:** yenilemede runbook §7.2 adım 5 gerçekleşmedi; `certbot certonly` yenileme yapılandırmasındaki kancayı sildi, nginx eski sertifikayı sundu, kanca elle çalıştırıldı (#386 yorumu, 01.12). Sunucudaki yenileme yapılandırması bir sonraki yenilemeye kadar kancasız (konfigürasyon denetimi 2026-12-09) | L+ | **L+** |
| c | Saha hazırlandı | Runbook §3.6 (geri dönüş), §7.2 (`--deploy-hook`), §10.2 (izin listesi uygulanışı); sürüm kontrol listesi 1.4 (A6, A6.1, disk) | F | **F** |
| d | Kurulu sistem işlevlerini sunabiliyor | `v0.3.0-rc.1` kurulumu A6 ✓; kabul oturumu bu yapıyla 13/13 | F | **F** |
| e | Operatör ve kullanıcı hazırlığı | `T1-kullanim-notu.md` katılımcılara verildi (07.12; kabul planı §4). Operatör: runbook | L | **F** |
| f | Sonuçlar ve anomaliler | Dağıtım kaydı: dönemde 5 satır (4 kurulum, 1 geri dönüş); 4 kurulumun 4'ünde A6 sütunu betik tarafından dolduruldu. Notlar tablonun üstünde (12.11 YB-05 giderildi). Kurulum anomalileri notta ve issue'da: #430 (16.11 ilk çalıştırma), #441 (18.11 adayın ilk çalıştırması), #444 (geri dönüşün kayıt adımı). 07.12'deki API kapsayıcısı yeniden oluşturma bir satır değil, `v0.3.0` notunda (#475, #481) | L+ | **L+** |
| g | Etkin ve işletime hazır | UAT için evet; geri dönüş 10 saniyede canlı sınandı (18.11 kaydı) | L+ | **F** |
| h | İzlenebilirlik | Dağıtılan her commit `main`'de; CI sonucu betikte. "Dağıtan" alanı sunucuda ve depoda aynı (#451). **Ama** `1eaee8f` 17.11'de CI'ı üç dakika önce kırmızıya dönmüşken kuruldu (`KR-150`'den önce; notta) | L | **F−** |

**PA 1.1 = L+** (12.11: L+). Altı çıktı F bandında. (b) ve (f) F'yi engelliyor: kurulum ve geri dönüş betiklerindeki dört kusur canlıda bulundu (C-05) ve çalışan yapılandırma ikinci kez dosyadan ayrıştı (C-04).

### 3.2 Temel uygulamalar
- **BP1.1 Sürüm stratejisi:** Sürüm kontrol listesi T1'de ilk kez baştan sona kullanıldı: A1–A11, B1–B2 kanıtları var (A6.1 dahil).
- **BP1.4 Geçiş bilgisi:** Şema değişen kurulumda kopya alındı ve doğrulamadan sonra silindi (`KR-144`; 17.11 notu) ✔.
- **BP2.5 Etkinleştirme:** Aday, etiketteki değil `main`'deki düzeltilmiş betikle (#441) yeniden kuruldu; kurulan kaynak etiketin kendisi. Sapma kayıtta gerekçeli ✔.
- **BP3 Geri dönüş:** 12.11'de yoktu; bugün yordam, iki sınama (15.11 kopya, 18.11 canlı) ve kontrol listesi adımı (A6.1) var. **Sınanmayanlar:** kopyadan canlı geri yükleme (şema aynıydı) ve #441/#444 sonrası düzeltilmiş `rollback-uat.sh` (A6.1 bir sonraki adayda).

### 3.3 PA 2.1 / PA 2.2 boşlukları
- **2.1(b)** SYG-PERS-065 karşılaştırması üretim geçişinde yinelenmeli (doğrulama raporu §6 madde 2; kabul raporu §4). TEC.10 YAKLAŞIM §8'deki "Üretim ortamı ve geçiş planı" satırı bunu anmıyor (C-10).
- **2.1(c)** Elle yapılan sunucu işlemleri (07.12 `docker restart`, 01.12 `certbot certonly`) runbook'tan saptı; ikisi de sonradan elle karşılaştırmayla bulundu (C-04, C-11).
- **2.2(b)** Dağıtım kaydına betik dışı yapılandırma değişikliği satır olarak girmiyor (07.12). Konfigürasyon denetimi 2026-12-09 kapsamında.
- **2.2(c)** YAKLAŞIM 1.2 (20.11): geri dönüş "Kısmen" doğru yazılmış ✔.

### 3.4 12.11'e göre değişim

| 12.11 bulgusu / işi | Durum |
|---|---|
| YB-02 SYG-PERS-065 taahhüt kayıtları | ✅ `KR-139` (8); kabul oturumunda 5/5 (PİN-01) |
| YB-03 geri dönüş yordamı | ✅ #394: yordam, iki sınama, A6.1 |
| YB-04 `main` dışı commit | ✅ #391 ata denetimi; `KR-150` CI denetimi |
| YB-05 dağıtım kaydı tablosu | ✅ Notlar tablonun üstünde |
| YB-13 TLS bitişi | ✅ 01.12'de yenilendi (`KR-139` (6)); runbook adımı sapması (C-11) |

---

## 4. TEC.11 — Geçerleme

### 4.1 Çıktılar

| # | Çıktı (kısa) | Kanıt (12.11 sonrası) | 12.11 | 09.12 |
|---|---|---|---|---|
| a | Geçerleme kriterleri | `T1-kabul-plani.md` 0.1–0.12: 13 senaryo (PKS), 12 kanıt gösterimi (PKG), PİN-01, T-01…T-16; 45 PG-PERS'in kapsamı; 13 maddelik giriş ölçütü | F | **F** |
| b | Hizmetlerin varlığı teyit edildi | Bilgi İşlem provası (15.11; dolu liste `kayitlar/2026-11-15-t1-bi-prova-listesi.docx`), İK ön denemesi (17.11), kabul oturumu (08.12) | L+ | **F** |
| c | Geçerleme kısıtları | YAKLAŞIM 1.5; giriş ölçütleri oturumdan önce tek tek işaretlendi; çalışan izin listesi ve sürüm oturumdan bir gün önce yeniden doğrulandı (#475) | F | **F** |
| d | Sistem geçerlendi | 08.12 oturumu, UAT, `42d62bf`: 13/13 senaryo, 12/12 gösterim, PİN-01 uygun, T-01…T-16 uygun; karar Kabul, koşulsuz (`KR-153`) | L+ | **F** |
| e | Destekleyici sistemler | UAT, izin listesi (37 alıcı), iki telefon, kullanım notu. İzin listesinin çalışan uygulamada etkin olması elle karşılaştırmayla sağlandı (#477) | F | **F** |
| f | Sonuçlar ve anomaliler | Kabul formu §2–§5; gözlem sütunu ve İK'nın yazılı gözlemi (form §5, #219'un uygulanması); kabulde `[HATA]` açılmadı. **Eksik:** kabul raporu §4 "Kalan riskler", adaydan sonra `main`'de düzeltilen ürün hatasını (#469) ve çalışma zamanı paketindeki iki yüksek önemli açığı (#473) anmıyor; ikisi de kabul edilen sürümde (C-02) | L | **L+** |
| g | Paydaş onayının nesnel kanıtı | Word formun aslı ve depo kopyasının SHA-256 özetleri kayıtlı; depo kopyasının özeti bu denetimde doğrulandı (`63eef1…130b`, kayıttakiyle aynı). Karar verenin rolü ve kararı `KR-153`'te. İmza `KR-107` ile proje sonunda. Gözlem: Word formun son değişiklik zamanı 22:35, oturum 15:00 (C-12) | L | **L+** |
| h | İzlenebilirlik | Matris §7 "Kabul" sütunu 45/45; kabul raporu §5 | F | **F** |

**PA 1.1 = F−** (12.11: L+). Altı çıktı F, ikisi L+. Bant içi konum (−) (f) ve (g)'den gelir.

**#209'un T1'de sınanması (TEC.11 tarafı):** Kabul formu, kabul raporu, `KR-153` ve dağıtım kaydı aynı commit'i (`42d62bf`) gösteriyor. UAT'de bu commit 18.11'den beri çalışıyor; 07.12'de çalışan imajın commit'i yeniden doğrulandı. Aday, üç ertelemeye rağmen değişmedi (kabul raporu §3.1) ✔. Etkili, bir istisnayla: adaydan sonra `main`'e giren düzeltmelerin kabul edilen sürümde olmadığı kayda geçmedi (C-02).

### 4.2 Temel uygulamalar
- **BP1.1 Strateji:** D-01 sırası uygulandı: G2 (15.11) → İK ön denemesi (17.11) → aday (18.11) → oturum ✔.
- **BP1.3 Amaç, koşul, ölçüt:** Plan; değişiklik talepleri (#424, #425, #432) teyit maddesi olarak plana girdi ✔.
- **BP2 Geçerleme:** Senaryoları katılımcılar kendileri uyguladı; personel katılımcılar İK ve Bilgi İşlem dışından iki birimden seçildi (T3 kabul raporu §6 madde 4'ün önerisi) ✔.
- **BP3.3 Mutabakat:** Kayıtlı, imzasız (bilinen durum).

### 4.3 PA 2.1 / PA 2.2 boşlukları
- **2.1(a)** Oturum iki kez ertelendi (16–20.11 → 23–27.11 → 08.12). Her ertelemenin nedeni ve kararı kayıtlı (`KR-151`, `KR-152`) ✔. Ama aday 20 gün bekledi ve bu sürede `main`'e 22 commit girdi. Bekleme sırasında gelen düzeltmelerin adayı etkileyip etkilemediğini soran bir adım yok (C-02).
- **2.1(d)** İK oturumu planladı, katılımcıları seçti, kararı verdi ✔.
- **2.2(b)** Form, plan 0.10 ile dolduruldu; oturum günü plan 0.11'di. Fark ve içeriğin aynı olduğu formda açıkça yazılı ✔.
- **2.2(d)** `KR-107` teyidi (`KR-139` (3)) yine kanıtı üreten birimce verildi; M-12'nin istediği Üst Yönetim veya Kalite Uzmanı teyidi kayıtlı değil (C-13).

### 4.4 12.11'e göre değişim

| 12.11 bulgusu / işi | Durum |
|---|---|
| YB-01 T1 kabul planı, takvim, katılımcılar | ✅ #388 → #398, #399, #458, #475, #481 |
| 2.1(d) katılımcı kuralı "İK seçer" (#219) | ✅ Uygulamada İK dışı iki birim seçildi |
| 2.1(g) İK hesapları | ✅ PİN-01: 5 aktif rol üyesi, 5 taahhüt |
| YB-14 / M-12 `KR-107` tek taraflı | ⚠️ `KR-139` (3) teyit etti; teyit eden yine Bilgi İşlem (C-13) |

---

## 5. TEC.13 — Bakım

### 5.1 Çıktılar

| # | Çıktı (kısa) | Kanıt (12.11 sonrası) | 12.11 | 09.12 |
|---|---|---|---|---|
| a | Bakım kısıtları | YAKLAŞIM 1.1–1.4 (14–20.11): zamanlanmış tarama, Dependabot, npm orta eşiği (`KR-143`), süreli istisna (`KR-149`), etiket kuralı. Hedef çözüm süresi hâlâ yok (§7) | L | **L+** |
| b | Destekleyici sistemler | `main-failure-check`, `main-health-sweep`, hata etiketleri iş akışı, apt yeniden deneme kapısı (#455). **Sınırlar:** tarama 6 saatte bir planlı, fiilen 611,7 saatte 48 kez çalıştı (plan ≈ 102), en uzun ara 28,8 sa; eski commit'in `cancelled` sonucu başı doğrulanmış `main`'i kırmızı gösterdi (#483, #484) (C-06) | L+ | **L+** |
| c | Onarılmış öğeler | 19 `[HATA]`'nın 19'u kapandı. Düzeltmelerde regresyon testi veya otomatik kural: #419, #422 test; #430, #441, #444 betik kuralı; #446 belge kuralı 8; #455 A34; #469 ESLint kuralı ve belirlenimci birim testi | L+ | **F** |
| d | Değişiklik ihtiyacı raporlandı | 19 `[HATA]`, 4 `[DEĞİŞİKLİK]` (#415, #424, #425, #432), denetim dışından 5 `[DÜZELTİCİ]` (#413, #438, #450, #460, #477). Elle açılan 10 hata kaydının 10'unda "neden yakalanmadı"; otomatik açılan 9 kaydın 9'unda neden, etki ve önlem yorumda | L+ | **F** |
| e | Arıza ve ömür verisi | `raporlar/2026-11-14-t1-bakim-egilim-raporu.md` (13.10–14.11; 12.11 YB-07 giderildi). Kabul dönemi (14.11–09.12) için rapor yok; YAKLAŞIM §7 "her modül sonunda" diyor, rapor "sonraki T2 sonunda" diyor. Ham veri aşağıda | P | **L** |

**PA 1.1 = L+** (12.11: L).

**Ham veri (12.11–09.12; `gh issue list --label tur:hata --search "created:>=2026-11-12"`):** 19 kayıt, 19'u kapalı. #404 14.11 raporunda sayılmıştı; yeni olan 18.

| Sınıf | Kayıtlar | Sayı | Açık kalma (en kısa – en uzun; ortanca) | Önceki dönem (14.11 raporu) |
|---|---|---:|---|---|
| `main` kırmızı / doğrulanmadı | #434, #443, #455, #478–#480, #483–#484 | 8 (5 olay) | olay başına 3 dk – 31,7 sa; **11,4 sa** | 7 kayıt (5 olay); 31 dk – 13,8 sa; 3,8 sa |
| Ürün hatası | #419, #422, #469 | 3 | 4,2 – 25,3 sa; **11,7 sa** | 5; 34 dk – 2,8 sa; 1,9 sa |
| Doğrulama kanıtı eksik | #420 | 1 | 4,2 sa | — |
| UAT yapılandırması | #423 | 1 | 11,7 sa | — |
| Kurulum, geri dönüş, yük betiği | #430, #441, #444, #446 | 4 | 3,8 – 18,4 sa; **14,5 sa** | — (yeni sınıf) |
| Güvenlik açığı (PR CI'ında, `main`'den önce) | #473 | 1 | 1,0 sa | 2; 17 dk – 13,5 sa |
| Kararsız test | #404 | 1 | 42 dk | 3 |

**Haftalık dağılım:** 12–15.11: 5 · 16–22.11: 8 · 23–29.11: 0 · 30.11–06.12: 1 · 07–09.12: 5. Tepe, kabul hazırlığı haftasıdır (16–22.11). Bu haftadaki sekiz kaydın dördü betik, ikisi `main` CI'ındaki npm duyurusu kaynaklı. 23.11–06.12'de geliştirme yoktu; tek kayıt yeni yayımlanan açıktır.

**`main` kırmızı / doğrulanmadı olayları (kırmızıdan yeşile):**

| Olay | Kayıt | Kök neden | Başlangıç (UTC) | `main` yeniden yeşil | Süre | Kayıt nasıl açıldı |
|---|---|---|---|---|---|---|
| 1 | #434 | Yamasız `picomatch` duyurusu (npm kapısı) | 17.11 20:04 (`1eaee8f`) | 18.11 07:36 (`104948f`) | 11 sa 32 dk | `main-failure-check` |
| 2 | #443 | Duyuru geri çekildi; istisna "bayat" (`KR-149`) | 18.11 19:05 (`94b8ec1`) | 18.11 20:18 (`9dedb56`) | 1 sa 13 dk | `main-failure-check` |
| 3 | #455 | Ubuntu paket arşivine erişilemedi | 19.11 12:16 (`fc4cc28`) | 19.11 19:18 (yeniden çalıştırma) | 7 sa 01 dk; kayıt kalıcı önlemle 27,4 sa'te kapandı | `main-failure-check` |
| 4 | #469 | Ürün yarış koşulu; uçtan uca test ara sıra düşüyordu | 21.11 12:43 (`d3ba13a`) | 22.11 14:15 (`1855db4`) | 25 sa 32 dk (Cumartesi–Pazar) | `main-failure-check`; tarama yorumu |
| 5 | #478–#480 | GitHub Actions başlatma hatası (`startup_failure`; CI için çalışma oluşmadı) | 07.12 19:24 (`261aef6`) | 09.12 09:47 (`a6ae09b`) | 38 sa 23 dk; tespit 6 sa 39 dk sonra | `main-health-sweep` (08.12 02:04) |
| 6 | #483–#484 | Kuyrukta takılan eski yeniden çalıştırmanın elle iptali (Bilgi İşlem, Claude) | 09.12 09:46 (`261aef6`) | — (baş `a6ae09b`; API sözleşme ve Dal Koruma 09:38'de yeşil, CI 09:47'de bitti) | kayıt 3 dk açık | `main-failure-check` |

- **`main` CI:** 48 commit'in 47'sinde çalışma var. 43'ü ilk denemede başarılı. 4'ü başarısız: `1eaee8f`, `94b8ec1`, `fc4cc28` (yeniden çalıştırmayla geçti), `d3ba13a`. `261aef6` için CI çalışması hiç oluşmadı.
- **Kayda girme:** 6 olayın 6'sı otomatik kayda girdi (#208 sürüyor). Kırmızıyken birleşen özellik PR'ı yok. 5. olay sırasında yalnız belge PR'ı (#482) birleşti.
- **Dependabot:** Dönemde 4 yeni uyarı. Üçü (`react-router`, 2 yüksek, 1 orta; çalışma zamanı) 01.12 03:04–03:10'da açıldı; kayıt (#473) 19:10'da, bir PR'ın CI'ı düşünce açıldı; yükseltme aynı gün 20:12'de. #10 (`minimatch`, düşük, geliştirme) 06.12'den beri açık; kural gereği eğilim raporunda değerlendirilecek, rapor yok.

### 5.2 Temel uygulamalar
- **BP2.1 Olay gözden geçirmesi:** Issue bazında ✔. Kayıtlar dürüst: "neden yakalanmadı" alanı aynı sınıfın önceki örneğini (#357, #373, #295) açıkça anıyor.
- **BP2.5 Önleyici bakım:** npm kapısı ve Dependabot yeni açığı aynı gün yakaladı ✔. Kabul edilen sürüm bu açıkları taşıyor (C-02).
- **BP3 Düzeltme:** Her düzeltmede test veya kural ✔. **Ama** sınıf yerine madde: #419 (#357 sınıfı; düzeltme yine tek ekranda), #469 (#373 kökü; ancak ikinci tekrarda ESLint kuralı). Önceki dönemde #404 de #295'in ikinci tekrarıydı (C-03).
- **BP4.2 Eğilim:** Kabul dönemi için analiz yok; bu ek ham veriyi verir.
- **BP4.3 İzlenebilirlik:** 19 kaydın 19'unda `tur:hata`, `surec:TEC.13` ve öncelik (12.11'de 4/17 ihlal; #393 ile iş akışı tamamlıyor) ✔.

### 5.3 PA 2.1 / PA 2.2 boşlukları
- **2.1(a)** Hedef çözüm süresi üçüncü denetimde de yok (YAKLAŞIM §7). Ürün hatası ortancası 1,9 sa'ten 11,7 sa'e çıktı; ölçüt olmadığı için iyi mi kötü mü söylenemiyor (C-09).
- **2.1(c)** `main` izlemesi işliyor, ama tasarımın yarısı sıklıkta (C-06). Elle iptal kuralı yazılı değil.
- **2.1(e)** Bir yazılım ajanı `main` çalışmalarını iptal etti; CONTRIBUTING §1.1 bu işlemi düzenlemiyor (C-06).
- **2.2(b)** Etiket kuralı otomatik ✔. TEC.13 YAKLAŞIM §2.1 adım 5 ("kabul adayını etkiliyorsa yeni aday") #469'da uygulanmadı ve kararı kayıtlı değil (C-02).

### 5.4 12.11'e göre değişim

| 12.11 bulgusu / işi | Durum |
|---|---|
| YB-07 bakım/eğilim raporu | ✅ #393: 14.11 raporu; kabul dönemi raporu yok (C-09) |
| YB-08 etiket kuralı | ✅ #393: iş akışı; 19/19 |
| YB-09 Dependabot #5 ve orta önem kuralı | ✅ #5 14.11'de kapandı; `KR-143` |
| YB-06 YAKLAŞIM 1.0 bayat | ✅ 1.1–1.4 (#392, #393, #434, #408) |
| M-06 "neden yakalanmadı" yanıtsız | ✅ #390: 10/10 elle açılan kayıtta dolu |

---

## 6. 12.11 düzeltici işlerinin etkinliği (bu beş süreç)

| İş | Ne yapıldı | Etkinlik |
|---|---|---|
| #386 UAT sır kopyası, yeniden başlatma, TLS | Kopya silindi (13.11), çekirdek yeniden başlatıldı, TLS 01.12'de yenilendi; CI belge kuralı 12 (`--deploy-hook`) | **Kısmen etkili.** Üç madde zamanında kapandı. İki sapma kayıtlı: kopya karşılaştırılmadan silindi (gerekçeli); TLS'te runbook adımı uygulanmadı ve nginx eski sertifikayı sundu. Kalıcı önlem belgeyi denetliyor, sunucudaki yapılandırmayı değil (C-11) |
| #388 T1 kabul aşamasının planlanması | #397, #398, #399 açıldı ve kapandı; kabul 08.12 | **Etkili.** Bütün kabul çıktıları üretildi; TEC.9 ve TEC.11 kabul edilen sürümü kapsıyor. İstisna: entegrasyon raporu planın dışında kaldı (C-01) |
| #391 dağıtım betiği ve ortam dosyaları | A6 betikte, ata ve sır dizini denetimi, örnek ortam dosyası CI'da; sonra `KR-150` (CI denetimi) | **Etkili, kusurlu.** 4/4 kurulumda A6 kayıtlı; `main` dışı veya kırmızı commit artık kurulamıyor. Ama betiğin kendisi iki kez ilk çalıştırmada durdu (#430, #441) (C-05) |
| #392 belge içerik tutarlılığı (TEC.8 kısmı) | YAKLAŞIM §2 LOGO satırı (14.11) | **Etkisiz kaldı.** İki gün sonra #425 ile yeniden bayat (C-01) |
| #393 bakım eğilim raporu, Dependabot, etiketler | 14.11 raporu, `KR-143`, etiket iş akışı | **Etkili.** Etiket 19/19; npm orta eşiği #473'ü aynı gün yakaladı. Eğilim raporu kabul dönemi için yinelenmedi (C-09) |
| #394 UAT geri dönüş yordamı | `rollback-uat.sh`, runbook §3.6, `KR-144`, 15.11 ve 18.11 sınamaları, A6.1 | **Etkili.** Canlı dönüş 10 sn; prova kendi kusurunu (#444) buldu. Düzeltilmiş betik ve kopyadan canlı geri yükleme henüz sınanmadı |
| #395 geri yön kapsamı, kaçan hatalar | İzin ve uç nokta kapsamı; "neden yakalanmadı" yanıtları; `KR-145` yerel deneme | **Kısmen etkili.** Kabulde hata çıkmadı ve prova öncesi dört bulgu yakalandı. Ama G2'den sonra iki ürün hatası (#419, #469) önceki hataların sınıfından geldi (C-03) |
| #209 (13.10) kabul kanıtı kabul edilen sürümde | TEC.9 YAKLAŞIM §2.2(4), kontrol listesi A2 | **TEC.9'da etkili (§2.1), TEC.11'de etkili (§4.1), TEC.8'de etkisiz (C-01).** Kural yalnızca kontrol listesine adım olarak girdiği süreçte uygulandı |

---

## 7. Yeni bulgular (09.12) — önceliklendirilmiş

| No | Bulgu | Süreç / öznitelik | Önem | Önerilen iş | Nerede giderilir |
|---|---|---|---|---|---|
| C-01 | **T1 entegrasyon raporu kabul edilen sürümü kapsamıyor.** Rapor 1.0 `6dbe9d5`'te kaldı; kendi "v0.3.0-rc.1 için güncellenir (#399)" sözü yerine gelmedi. `6dbe9d5` → `42d62bf` arasında 81 `src` dosyası değişti; altıncı LOGO tablosu (`LH_001_ASSIGN`), #422/#423/#477 anomalileri ve TLS kancası sapması raporda yok. Bu, 13.10 YB-07'nin (T3 raporu `rc.2`'de kalmıştı) ikinci modülde aynen tekrarıdır. Kök neden: TEC.8 YAKLAŞIM §3.5 kuralı sürüm kontrol listesinde adım değil (A2 yalnız doğrulama raporunu sorar). YAKLAŞIM §2 LOGO satırı da yine bayat ("beş tablo") | TEC.8 g, a; PA 2.1(a), 2.2(c)(d) | **Yüksek** | Raporu `v0.3.0`'a bağla (2.0). Sürüm kontrol listesine adım ekle: A2'ye entegrasyon raporu, B1'e "rapor kabul edilen commit'i gösteriyor". CI denetimi: her `vX.Y.0` etiketi için modül entegrasyon raporunun "Entegre edilen yapı" satırı o commit'i anmalı; SYG §2.3 değişince TEC.8 YAKLAŞIM §2 de değişmeli | Ayrı iş (düzeltici) |
| C-02 | **Kabul edilen sürümde, `main`'de düzeltilmiş bilinen sorunlar var ve değerlendirme kaydı yok.** Aday (18.11) ile kabul (08.12) arasında `main`'e #469 (personel listesinde görünüm seçimi kayboluyor; hata #322'den beri) ve #473 (`react-router` çalışma zamanında 2 yüksek, 1 orta açık) girdi. İkisi de `42d62bf`'de, yani `v0.3.0`'da ve UAT'de. TEC.13 YAKLAŞIM §2.1 adım 5 ("kabul adayını etkiliyorsa yeni aday") için karar yok. Kabul raporu §4 bunları anmıyor. Giriş ölçütü yalnız **açık** `[HATA]` kaydını soruyor; ikisi kapalıydı | TEC.11 f; TEC.13 PA 2.1(b); TEC.10 | **Orta** | Kontrol listesi B1'e "adaydan sonra `main`'e giren `fix`/güvenlik commit'lerinin listesi ve kararı (yeni aday / sonraki sürüm), İK'ya bilgi" adımı ve bunu üreten komut. `v0.3.0` için kararı geriye dönük yaz; kabul raporu §4'e ve CHANGELOG `[0.3.0]`'a "bilinen sorunlar" ekle | Ayrı iş |
| C-03 | **Ürün hatalarında sınıf yerine madde düzeltiliyor.** #419'un kaydı "aynı sınıf #357'de görüldü, yalnızca o ekran düzeltildi" diyor; düzeltme yine tek ekranda. #469 "#373'teki hata aynı kökten; orada yalnızca o yol kapatılmıştı" diyor; genel önlem (ESLint kuralı) ancak ikinci tekrarda geldi. #404 de #295'in ikinci tekrarıydı. "Neden yakalanmadı" alanı tekrarı görüyor, ama kapanış ölçütü sınıf taramasını istemiyor | TEC.13 BP3; TEC.9 c; PA 2.1(c) | **Orta** | Hata şablonuna "aynı sınıf başka nerede? (tarama komutu ve sonucu)" alanı; ikinci tekrarda değil ilk düzeltmede kalıcı kural veya mimari test. #419 sınıfı için (ekranlar arası elle önbellek yenilemesi) ortak yenileme yolu veya denetim | Ayrı iş (düzeltici) |
| C-04 | **Çalışan yapılandırma ile ortam dosyası ikinci kez ayrıştı.** 07.12'de izin listesi dosyada güncellendi, API `docker restart` ile yeniden başlatıldı; çalışan uygulama eski 29 alıcılık listeyle kaldı. `/health/notifications` `Healthy` döndü. #423'ün önlemi yalnız İK adresini kapsamıştı; belge kuralı 7 sunucudaki elle komutu göremez. Kabul oturumu elle karşılaştırmaya dayandı. Kalıcı önlem #477 açık ve "kabulden sonra" planlı | TEC.10 b, f; TEC.8 f; PA 2.1(c) | **Orta** | #477'yi bir sonraki UAT yapılandırma değişikliğinden önce tamamla (sağlık ucunda alıcı sayısı ve özet, ayrışmada `Degraded`). Betik dışı yapılandırma değişikliği için dağıtım kaydına satır kuralı | #477 |
| C-05 | **Kurulum ve geri dönüş betiklerinin davranışı yalnızca canlıda sınanıyor.** Dönemde dört betik kusuru ilk canlı kullanımda bulundu (#430, #441, #444, #446). Kabul adayının ilk kurulumu ve canlı geri dönüş provası betik hatasıyla durdu. Her biri için desen kuralı eklendi (`env-example-check`, belge kuralı 8); betiklerin uçtan uca davranış sınaması yok. Düzeltilmiş `rollback-uat.sh` canlı sınanmadı | TEC.10 b, f; BP3; PA 2.1(c) | **Orta** | CI'da geçici bir yığında `deploy-uat.sh` ve `rollback-uat.sh`'in yerel kipte sınanması (sağlık bekleme, kayıt adımı, kopyasız ve kopyalı dönüş) ya da gerekçeli karar. A6.1'i T2'nin ilk adayında kopyalı yolla yap | Ayrı iş |
| C-06 | **`main` doğrulama izlemesinin sınırları.** (1) `main-failure-check`, `head_sha`'ya bakmadan her `cancelled` sonucunu kırmızı sayıyor: 09.12'de başı doğrulanmış `main`'de eski commit'in elle iptali iki kayıt açtı (#483, #484). (2) `main` çalışmalarının elle iptali CONTRIBUTING §1.1'de düzenlenmemiş; iptali bir yazılım ajanı yaptı. (3) `startup_failure` iş akışı tetiklemedi; olay 6 sa 39 dk sonra taramayla bulundu ve `main` 38 sa 23 dk doğrulanmadı; kabul oturumu ve kabul kaydı bu aralıkta. (4) Tarama 6 saatte bir planlı, fiilen planın ≈%47'si kadar çalıştı (611,7 sa'te 48 çalışma; en uzun ara 28,8 sa). 12.11'deki "93/93 çalıştı" ölçüsü bunu göstermiyordu | TEC.13 b; PA 2.1(c)(e) | **Orta** | `main-failure-check`: kaydı açmadan önce `main`'in başını sorgula; eski commit'in `cancelled`/`startup_failure` sonucu baş doğrulanmışsa kayıt yerine not (testli). CONTRIBUTING §1.1: "`main` çalışması elle iptal edilmez; takılan yeniden çalıştırma için yordam". Taramanın fiili sıklığını ölç ve YAKLAŞIM'a yaz; gerekirse ikinci tetikleyici | Ayrı iş (düzeltici) |
| C-07 | Kabul dönemi (14.11–09.12) için bakım eğilim raporu yok; YAKLAŞIM §7 "her modül sonunda" diyor, 14.11 raporu "sonraki T2 sonunda" diyor. Dependabot #10 (düşük) kural gereği bu raporda değerlendirilecek | TEC.13 e; PA 2.2(c) | Düşük | 14.11 raporuna kabul dönemi bölümü (§5.1 ham verisi) veya ayrı rapor; YAKLAŞIM ile raporun "ne zaman" ifadesini eşitle | Ayrı iş (küçük) |
| C-08 | Performans ölçüm raporu kabul edilen sürümde 0.5 (taslak numarası); 12.11 Ek C §2.3 önerisi uygulanmadı | TEC.9 PA 2.2(c) | Düşük | 1.0'a bağla; kontrol listesi B1'e "kabul kanıtı olan raporlar 1.x" maddesi | Ayrı iş (küçük) |
| C-09 | Hedef çözüm süreleri üçüncü denetimde de yok; ürün hatası ortancası 1,9 sa → 11,7 sa, betik hataları 14,5 sa. Dependabot uyarısı ile kayıt arasında 16 sa (01.12) | TEC.13 PA 2.1(a) | Düşük | YAKLAŞIM §7'ye öncelik başına hedef süre; Dependabot uyarısının kayda dönüşme yolu | Ayrı iş (küçük) |
| C-10 | SYG-PERS-065 karşılaştırmasının üretim geçişinde yinelenmesi yalnız doğrulama raporu §6 ve kabul raporu §4'te; TEC.10 YAKLAŞIM §8 geçiş planı satırı anmıyor | TEC.10 PA 2.1(b) | Düşük | TEC.10 YAKLAŞIM §8'e "üretim geçişinde yinelenecek kabul kontrolleri" listesi | Ayrı iş (küçük) |
| C-11 | TLS yenilemesinde runbook adımı gerçekleşmedi; nginx eski sertifikayı sundu; elle düzeltildi. Kalıcı önlem (belge kuralı 12) komutu denetliyor; sunucudaki yenileme yapılandırması bir sonraki yenilemeye kadar kancasız | TEC.10 b; R-18 | Düşük | Sunucu yapılandırmasını şimdi düzelt veya bir sonraki yenileme (30.01.2027) için tarihli iş; konfigürasyon denetimi 2026-12-09'a bağla | Konfigürasyon denetimi / ayrı iş |
| C-12 | Word kabul formunun son değişiklik zamanı 08.12 22:35; oturum 15:00'te başladı. Özet bu hâlden alındı; oturumda doldurulan hâl ile arasında ne değiştiği kayıtlı değil | TEC.11 g | Gözlem | Özet oturum sonunda alınır; sonradan eklenen metin (ör. gözlem) kayıtta ayrıca belirtilir | Kabul yordamı (TEC.11 YAKLAŞIM §6) |
| C-13 | `KR-107` teyidi (`KR-139` (3)) yine kanıtı üreten birimce verildi; M-12'nin istediği üst teyit yok. İki modülün (T3, T1) kabul formu imzasız | TEC.11 g; MAN.8 bağımsızlık | Gözlem | Üst Yönetim veya Kalite Uzmanı teyidi | Ana raporda karar |

**Seviye 2 için ne gerekiyor?**
- **TEC.9 ve TEC.11** kurala göre Seviye 2'de. Kalıcı olması için T2'de aynı çıktıların kendiliğinden üretilmesi gerekir. C-02 ve C-03 giderilmezse TEC.11 (f) ve TEC.9 (c) yeniden L'ye düşebilir.
- **TEC.8** için C-01 yeterli: rapor kabul edilen sürüme bağlanırsa PA 1.1 F'ye yaklaşır.
- **TEC.10** için C-04 ve C-05 gerekir.
- **TEC.13** için C-06, C-07 ve C-09 gerekir: izleme ölçülür, eğilim her modül sonunda yazılır, hedef süre konur.

---

## 8. Güçlü yönler (denge için)

1. **Kabul kanıtı kabul edilen adayı kapsıyor (TEC.9, TEC.11).** Doğrulama raporu ve G2 aday için yenilendi; tutarlılık `git diff` ile gösterildi; KPÖ'ler aday imajıyla yeniden ölçüldü; CI kanıt özeti çalışma biter bitmez (bir dakika sonra) hazırdı. T3'teki "kanıt ara adayda kaldı" dersi bu iki süreçte kapandı.
2. **Prova ve ön deneme işe yaradı.** Plan–kod karşılaştırması ve Bilgi İşlem provası dört bulguyu (#419, #420, #422, #423) ve üç değişiklik talebini oturumdan önce çıkardı. Kabul oturumunda 13/13 senaryo geçti ve hiç `[HATA]` açılmadı.
3. **Geri dönüş bir ayda sıfırdan canlı provaya geldi.** Yordam yazıldı, kopya ayrı kapsayıcıda geri yüklendi (36/36 tablo eşit), canlı dönüş 10 saniyede doğrulandı. Prova, yazılma amacına uygun olarak betiğin kendi kusurunu buldu.
4. **Otomatik kayıt sürüyor.** Altı `main` olayının altısı kendiliğinden kayda girdi; 19 hata kaydının 19'unda etiket, elle açılan 10 kaydın 10'unda "neden yakalanmadı" var. Kırmızı `main` üstüne özellik birleştirilmedi.
5. **Kabul katılımı genişledi.** İK, personel katılımcıları İK ve Bilgi İşlem dışından iki birimden seçti; PİN-01 kişisel veri yazılmadan, yalnız sayılarla kayda geçti.
6. **Sapmalar saklanmıyor.** Kırmızı CI'dan kurulum, betiğin ilk çalıştırmada durması, TLS kancasının silinmesi ve sır kopyasının karşılaştırmasız silinmesi kayıtlarda açıkça ve gerekçesiyle yazılı.

---

## Ek — Başlıca kanıt kaynakları

- `docs/33061/TEC.8-entegrasyon/YAKLASIM.md` (1.4), `raporlar/2026-11-15-t1-entegrasyon-raporu.md` (1.0; tek commit `6b52f61`)
- `docs/33061/TEC.9-dogrulama/YAKLASIM.md` (1.4), `raporlar/2026-11-15-t1-dogrulama-raporu.md` (2.2), `raporlar/2026-11-10-t1-performans-olcumu.md` (0.5), `kayitlar/2026-11-15-v0.2.0-103-g18b7611-ci-kanit-ozeti.md`, `kayitlar/2026-11-18-v0.2.0-114-g104948f-ci-kanit-ozeti.md`, `kayitlar/2026-11-18-v0.3.0-rc.1-ci-kanit-ozeti.md`; `tools/load-test/`
- `docs/33061/TEC.10-gecis/YAKLASIM.md` (1.2), `surum-kontrol-listesi.md` (1.4), `uat-ortami-kurulum-runbook.md`, `kayitlar/uat-dagitim-kaydi.md`, `kayitlar/2026-11-15-uat-geri-donus-sinamasi.md`, `kayitlar/2026-11-18-uat-geri-donus-sinamasi.md`; `docker/deploy-uat.sh`, `docker/rollback-uat.sh`
- `docs/33061/TEC.11-gecerleme/YAKLASIM.md` (1.5), `T1-kabul-plani.md` (0.12), `T1-kullanim-notu.md`, `kayitlar/2026-11-15-t1-bi-prova-listesi.docx`, `kayitlar/2026-12-08-t1-kabul-formu.md` ve `.docx` (SHA-256 bu denetimde doğrulandı), `raporlar/2026-12-08-t1-kabul-raporu.md`
- `docs/33061/TEC.13-bakim/YAKLASIM.md` (1.4), `raporlar/2026-11-14-t1-bakim-egilim-raporu.md` (1.1)
- `docs/33061/TEC.3-sistem-yazilim-gereksinimleri/gereksinimler/SYG-PERS.md` §2.3 (0.34–0.35); `docs/karar-kayit-defteri.md` `KR-107`, `KR-139`, `KR-142`–`KR-153`; `CHANGELOG.md` `[Yayımlanmamış]`, `[0.3.0]`; `.github/workflows/main-failure-check.yml`, `main-health-sweep.yml`; `.github/scripts/doc-consistency-check.mjs` (kural 7, 8, 12)
- Etiketler: `v0.3.0-rc.1` ve `v0.3.0` → `42d62bf`; `git diff 104948f 42d62bf -- src docker .github` boş; `git diff --stat 6dbe9d5 42d62bf -- src` 81 dosya
- Issue'lar: #386–#395, #397–#399, #404, #413, #415, #419–#425, #430, #432, #434, #438, #441, #443, #444, #446, #450, #451, #455, #458, #460, #469, #473, #475, #477–#481, #483, #484. PR'lar: #414, #436, #440, #470, #472, #474, #476, #482
- Actions: kabul adayı CI 44327567402 (`42d62bf`); `main` CI başarısızlıkları 44163531005, 44374809244, 44521262020 (2. denemede başarılı), 44903952220; `261aef6` iptal edilen çalışmalar 47900404291, 47900404304; `a6ae09b` doğrulaması 48272531449, 48272531531, 48272531495; `main-health-sweep` 12.11 20:00–09.12 arası 48 zamanlanmış çalışma
- Dependabot uyarıları #7–#9 (`react-router`, kapandı 01.12), #10 (`minimatch`, düşük, açık)
- UAT'nin bugünkü durumu: `MAN.5-konfigurasyon-yonetimi/raporlar/2026-12-09-t1-konfigurasyon-denetimi.md` (konfigürasyon denetimi 2026-12-09)

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-12-09 | 1.0 | İlk sürüm (#485) | Bilgi İşlem |
