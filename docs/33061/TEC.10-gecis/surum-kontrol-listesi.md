# Sürüm Kontrol Listesi

**Belge kimliği:** TEC.10-KL-SURUM
**Süreç:** TEC.10 — Geçiş, MAN.5 — Konfigürasyon Yönetimi, TEC.9 — Doğrulama, TEC.11 — Geçerleme
**Son güncelleme:** 2026-12-11 · **Sahibi:** Bilgi İşlem
**Dayanak:** `KR-097` (sürümleme), `KR-110` (konfigürasyon denetimi sıklığı), CONTRIBUTING §9

> **Neden var?** T3'te sürüm adımları beş ayrı belgede yazılıydı ve kontrol listesi yoktu.
> Sonuçları: rc.3'ün CI kanıt özeti etiket anında çıkarılmadı (#194); rc.3–rc.5 için
> konfigürasyon denetimi yapılmadı; yerel ortam güncellenmediği için eski sürüm görüldü
> (12.10); kabulden sonra modülün gereksinim issue'su açık kaldı (#62). Alınan dersler
> D-04, D-05 (`MAN.2-…/kayitlar/2026-10-13-t3-alinan-dersler.md`), #218.

Her adım bir PR'da veya kayıtta iz bırakır. Bir sürümde atlanan adım, ilgili PR'da
gerekçesiyle yazılır.

---

## A. Kabul adayı (`vX.Y.0-rc.N`)

**Önce (D-01):** İlk aday etiketlenmeden önce İK, G2'den sonra UAT'de sistemi serbestçe
dener ve Bilgi İşlem kabul planının senaryolarını prova eder.

| # | Adım | Kanıt |
|---|---|---|
| A1 | **Sürüm hazırlık PR'ı:** CHANGELOG'da `[X.Y.0-rc.N] — <tarih>` bölümü (tarih, etiketin konacağı gün, Türkiye saati); README sürüm satırı; kabul planı §3 sürüm satırı ve §4 "etiketlendi" maddesi **işaretsiz** | PR |
| A2 | Doğrulama raporu, G2'den sonra gelen değişiklik talepleri ve düzeltmeler için güncel mi? Değilse önce rapor güncellenir ve G2 yeniden kaydedilir (TEC.9 YAKLAŞIM §2.2). **Entegrasyon raporu** da adaya göre güncel mi: yeni dış arayüz, LOGO tablosu ve önceki sürümden sonra bulunan anomaliler (TEC.8 YAKLAŞIM §3.5, #488) | Rapor sürümleri |
| A3 | PR birleşince **`main` CI'ı yeşil** (CI, API sözleşme denetimi, Dal Koruma Denetimi) | Çalışma numarası |
| A4 | Açıklamalı etiket `main`'deki commit'e konur ve gönderilir: `git tag -a vX.Y.0-rc.N -m "<CHANGELOG başlığı>" <commit>` | `git tag -n2` |
| A5 | UAT'ye etiketten kurulum: `git checkout vX.Y.0-rc.N && bash docker/deploy-uat.sh`. Betik kendi doğrulamasını yapar ve dağıtım kaydına satır ekler | Betik çıktısı |
| A6 | **Kurulum sonrası kısa kontrol** — her kurulumda, etiketsiz kurulum dahil; `deploy-uat.sh` yapar ve tutmazsa dağıtım başarısız sayılır (#391): konteynerler `healthy`; sağlık uçlarının üçü `Healthy`; çalışan imajın commit'i etiketle aynı; son migration depodakiyle aynı; dışarıya açık portlar (`ss -ltnup`) yalnız 22/80/443; `secrets/` dizininde yalnız `.env.uat`; API günlüğünde hata yok; disk doluluğu kayda yazılır. Kurulum kökte 15 GB boş alanın altında başlamaz; A6 geçince saklama kuralı dışındaki imajlar ve fazla derleme önbelleği silinir (runbook §3.7, #450). Şema değiştiyse kurulum öncesi kopya alınmıştır ve geri dönüş yolu hazırdır (runbook §3.6, `KR-144`); kopya doğrulamadan sonra en geç 7 gün içinde silinir | Dağıtım kaydının A6 sütunu (betik yazar); kayıt PR'ında satır |
| A6.1 | **Canlı geri dönüş provası** — modülün **ilk** kabul adayında ve geri dönüş yordamı (`rollback-uat.sh`, runbook §3.6) değiştikten sonraki ilk adayda; A6'dan hemen sonra, aynı kurulum penceresinde. Önce `--kuru` ile plan görülür; sonra aynı şemadaki önceki sürüme dönülür (şema farklıysa kurulum öncesi kopyayla), betiğin doğrulaması geçer; ardından aday A5 ile yeniden kurulur ve A6 yeniden geçer. Sonuç ve süre bir kayda yazılır (`TEC.10-…/kayitlar/<tarih>-uat-geri-donus-sinamasi.md` biçiminde). Kuru çalıştırma ve geçici kapsayıcıda sınama bunun yerine geçmez (15.11.2026 sınaması §4) | Dağıtım kaydında "(geri dönüş)" satırı ve ardından adayın yeniden kurulum satırı; sınama kaydı; kayıt PR'ı (A9) |
| A7 | **CI kanıt özeti** etiketin commit'inin CI çalışmasından **hemen** üretilir: `node .github/scripts/ci-evidence-summary.mjs <çalışma> docs/33061/TEC.9-dogrulama/kayitlar/<tarih>-vX.Y.0-rc.N-ci-kanit-ozeti.md "<başlık>"` | Özet dosyası |
| A8 | **Tam konfigürasyon denetimi** — yalnız **İK kabul oturumuna sunulacak son adayda** (`KR-110`). Ara adaylarda A6 yeterlidir | `MAN.5-…/raporlar/` |
| A9 | **Kayıt PR'ı:** dağıtım kaydı satırı, CI kanıt özeti, A6 sonucu, yapıldıysa A6.1 geri dönüş provası kaydı, kabul planı §4 "etiketlendi ve UAT'ye kuruldu" maddesi işaretlenir | PR |
| A10 | İK belge seti (kabul planı, form, katılımcı notu) yeni sürüme göre **Word ile** yeniden üretilir; Masaüstü klasörü (BK-23) güncellenir. **Kabul planı değişince de** (teyit maddesi, senaryo, kanıt gösterimi) form yeniden üretilir; formdaki teyit maddesi başlıkları plandaki "Konu" sütunundan **aynen** alınır (T1'de T-10 başlığı eski anlamda kaldı, #486; CI denetler, ADR-0011 A21 (17)) | Dosya tarihleri |
| A11 | **Yerel ortam** aynı commit'ten yeniden derlenir ve migration'lar uygulanır: `cd docker && docker compose up -d --build api web`; `dotnet ef database update --context HrmsDbContext …` | `public-settings` yanıtı |

## B. Kabul (G3) ve modül sürümü (`vX.Y.0`)

| # | Adım | Kanıt |
|---|---|---|
| B1 | **Kabul kaydı PR'ı:** kabul formunun Markdown kaydı ve doldurulmuş Word formun üst verisi temizlenmiş kopyası (aslının ve kopyanın SHA-256 özetiyle, `KR-107`); kabul raporu; izlenebilirlik matrisinin "Kabul" sütunu; kabul planı durumu; karar defterine kabul kaydı; bilgi kayıt defteri; CHANGELOG `[X.Y.0]` ve README; modülün entegrasyon raporunda `Entegre edilen sürüm:` satırı kabul edilen etiketi (`vX.Y.0`) ve commit'ini anar; durum sütunu kabul edilen yapıya göredir (B2'deki etiket bu satırı CI'da bekler; ADR-0011 A21 (15), #488). **Adaydan sonraki düzeltmeler (#486):** son adaydan oturuma kadar `main`'e gelen ve uygulama kaynağını (`src/`, testler hariç) değiştiren her `fix`/`feat`/`perf` commit'i kabul raporunda adıyla anılır; yeni aday gerekip gerekmediği (TEC.13 YAKLAŞIM §2.1 adım 5) karar defterine yazılır ve İK'ya bilgi verilir. **Kabul kanıtı olan raporlar** (kabul planında ve raporunda anılan tarihli raporlar) 1.x sürümündedir. Doldurulmuş formun özeti oturum biter bitmez alınır. CI ilk ikisini denetler (ADR-0011 A21 (17)) | PR |
| B2 | Kabul edilen commit (son aday) **`vX.Y.0`** olarak etiketlenir; bu modülün baseline'ıdır. UAT'de aynı commit çalıştığı için yeniden kurulum gerekmez; dağıtım kaydına not düşülür. Modülün SYG belgesinin "Onay durumu" satırına baseline yazılır (`vX.Y.0`, tarih, kabul kararı); kabul raporu olan modülün SYG'si baseline'sızsa CI düşer (`requirement-traceability-check.mjs` denetim 6, #485) | `git tag -n2`; SYG başlığı |
| B3 | Modülün **`[GEREKSİNİM]` issue'su** kabul ölçütlerinin kanıtlarıyla kapatılır | Issue yorumu |

## C. Modül kapanışı (G4)

| # | Adım | Kanıt |
|---|---|---|
| C1 | 33061 süreç denetimi (15 süreç) ve öz değerlendirme tablosu | `MAN.8-…/raporlar/` |
| C2 | **Tam konfigürasyon denetimi** (`KR-110`); bilgi kayıt defteri depo dışı konumlarla karşılaştırılır (`KR-101`) | `MAN.5-…/raporlar/` |
| C3 | Kapanış gözden geçirmesi (G4) ve alınan dersler | `MAN.2-…/kayitlar/` |
| C4 | Durum raporu ve risk gözden geçirmesi (`KR-101`) | `MAN.2-…/raporlar/`, risk defteri |
| C5 | Denetim bulguları issue'ya veya gerekçeli kapatmaya bağlanır | Issue listesi |

---

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-10-15 | 1.0 | İlk oluşturma: T3 deneyiminden (#218, `KR-110`) | Bilgi İşlem |
| 2026-11-14 | 1.1 | A6 her kurulumda ve betikle; sonuç dağıtım kaydının A6 sütununda (#391) | Bilgi İşlem |
| 2026-11-15 | 1.2 | A6: kurulum öncesi kopya ve geri dönüş (`KR-144`, #394) | Bilgi İşlem |
| 2026-11-18 | 1.3 | A6.1: canlı geri dönüş provası, modülün ilk adayında ve geri dönüş yordamı değiştiğinde; A9'a kaydı (#399; 15.11.2026 geri dönüş sınaması §4'ün önerisi kalıcı adım oldu) | Bilgi İşlem |
| 2026-11-19 | 1.4 | A6: boş alan eşiği, imaj saklama kuralı ve disk doluluğu (#450) | Bilgi İşlem |
| 2026-12-09 | 1.5 | B2: SYG baseline satırı ve CI denetimi (T1 modül sonu denetimi B-07, #485) | Bilgi İşlem |
| 2026-12-10 | 1.6 | A2 ve B1: entegrasyon raporu kabul edilen sürüme bağlanır; B1 satırı CI'da (T1 modül sonu denetimi C-01, #488) | Bilgi İşlem |
| 2026-12-11 | 1.7 | A10: plan değişince form yeniden üretilir, teyit maddesi başlıkları plandan aynen; B1: adaydan sonraki düzeltmeler ve kararı, kabul kanıtı raporlar 1.x, form özeti oturum biter bitmez (T1 modül sonu denetimi B-04, B-14, C-02, C-08, C-12, #486) | Bilgi İşlem |
