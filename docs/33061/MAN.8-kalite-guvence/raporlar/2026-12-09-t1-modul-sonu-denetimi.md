# 33061 Süreç Denetim Raporu — T1 Modül Sonu

**Belge kimliği:** MAN.8-SGR-2026-12-09
**Süreç:** MAN.8 — Kalite Güvence (süreç değerlendirmesi)
**Değerlendirme tarihi:** 2026-12-09
**Değerlendirilen dönem:** T1 geliştirme sonu denetiminden (12.11.2026, `main` @ `388da21`) T1 kabulünün ertesi gününe (`main` @ `a6ae09b`). Bu dönemde 48 PR birleşti (#396–#482). Dönemin başlıca olayları:
- 12.11 düzeltici işleri (#386–#395);
- dört değişiklik talebi (#415, #424, #425, #432);
- T1 doğrulama raporu ve G2 (15.11);
- Bilgi İşlem provası (15.11) ve İK ön denemesi (17.11);
- kabul adayı `v0.3.0-rc.1` (18.11, `42d62bf`);
- kabul oturumunun iki kez ertelenmesi (`KR-151`, `KR-152`);
- TLS yenilemesi (01.12);
- kabul (08.12, `KR-153`) ve `v0.3.0` etiketi (09.12).

**Dayanak:** TS ISO/IEC TS 33061, Madde 5 · TS ISO/IEC 33020, Madde 5.2.4 (PA 1.1, PA 2.1 a–g, PA 2.2 a–e) ve Madde 5.3 (ölçek)
**Değerlendiren:** Bilgi İşlem
**Ekler:** [Ek A — MAN.1, 2, 4, 5, 6](2026-12-09-t1-modul-sonu-denetimi-ek-A.md) · [Ek B — MAN.8, TEC.2, 3, 5, 7](2026-12-09-t1-modul-sonu-denetimi-ek-B.md) · [Ek C — TEC.8, 9, 10, 11, 13](2026-12-09-t1-modul-sonu-denetimi-ek-C.md) · Konfigürasyon denetimi: `MAN.5-konfigurasyon-yonetimi/raporlar/2026-12-09-t1-konfigurasyon-denetimi.md`

---

## 1. Amaç, sınırlar ve yöntem

### 1.1 Amaç

Modül sonu 33061 denetim kuralının dördüncü uygulamasıdır (T3: 02.10 ve 13.10; T1: 12.11 ve bu denetim). Sürüm kontrol listesi C1'in karşılığıdır. Üç soruya cevap arar:

1. 12.11'deki 10 düzeltici iş (#386–#395) etkili oldu mu, kabule kadar sürdü mü?
2. T1'in kabul aşamasında 15 süreç standardın ölçütlerine göre **fiilen** nasıl işletildi?
3. T2 başlamadan neyin düzeltilmesi gerekiyor?

### 1.2 Bu bir öz değerlendirmedir

Değerlendiren ile süreci yürüten aynı birimdir. Dereceler bir **teşhistir**, beyan değildir. Eklerin dördü kurala göre Seviye 2 eşiğini geçen süreç buldu. Bu rapor bu dört süreci, aşağıdaki iki koşul sağlanmadan Seviye 2 olarak **beyan etmez** (§3.1):
- aynı süreçlerdeki açık bulgular kapanır;
- bağımsız bir teyit alınır (12.11 M-12, Ek C C-13).

### 1.3 Yöntem

- **Süreç grupları:** 15 süreç önceki denetimlerdeki gibi üç gruba ayrıldı (Ek A, B, C). Her ek, ölçütleri standart belgelerinden okuyarak birbirinden bağımsız hazırlandı; ana rapor ekleri birleştirir ve derecelendirmeyi gerekçesiyle düzeltir.
- **Kanıt:** Her çıktı için dosya, issue/PR numarası, CI çalışması veya tarih arandı. "Planlandı" kanıt sayılmadı.
  - UAT sunucusunda yalnızca okuma komutları çalıştırıldı; sır ve kişisel veri açılmadı.
  - LOGO'ya bağlanılmadı.
  - PR onayları ve yorum düzenleme zamanları GitHub API'den okundu.
- **Aynı PR'da üretilen belgeler** dereceye kanıt **sayılmadı**; bir sonraki denetimde sayılır. Bunlar: durum raporu 4, risk gözden geçirmesi, kapanış gözden geçirmesi, bu PR'daki düzeltmeler.
- **Kritik iddialar ana rapordan önce doğrudan doğrulandı:**
  - UAT'de `42d62bf` çalışıyor; migration 38/38; dışarıya yalnızca 22/80/443; disk %18.
  - TLS sertifikası 01.03.2027'ye kadar geçerli; yenileme yapılandırmasında kanca **yok**.
  - `/var/run/reboot-required` 25.11'den beri var (iki çekirdek, `libc6`, `dbus`).
  - SYG-PERS'in ilk satırı 17.11'den (`d4a89c0`, #427) beri bozuktu: başlık yerine bir tablo parçası vardı. Belge tutarlılığı denetimi bunu görmüyordu.
  - Karar defterinde KR-146 ve KR-147'nin durum hücreleri #433'ten (17.11) beri yer değiştirmişti.
  - SYG-PERS'te kabulden sonra baseline yazılmamıştı; izlenebilirlik denetimi bu yüzden eksik kanıtı uyarıda bırakıyordu.
  - `v0.3.0` = `v0.3.0-rc.1` = `42d62bf`. #469 ve #473'ün düzeltmeleri bu commit'te yok.
- **Ölçüm:** K1–K6 dönem için bu denetimde hesaplandı (Ek B §3.5).

### 1.4 Seviye kuralı

- **Seviye 2:** PA 1.1 = F, PA 2.1 ≥ L ve PA 2.2 ≥ L.
- **Seviye 1:** PA 1.1 ≥ L.
- Aksi hâlde **Seviye 0.**

---

## 2. Yönetici özeti

- **T1 kabul edildi ve kapanabilir; süreç tarafında ilerleme gerçek.**
  - 12.11 iş planının 10 işinin 10'u kapandı (K2 medyan 1,70 gün).
  - Beşi etkili oldu: #387, #388, #391, #393, #394.
  - Beşinde amaç kısmen kaçtı: #386, #389, #390, #392, #395.
  - Kabul koşulsuz geldi: 13/13 senaryo, 16/16 teyit, kabulde hata kaydı yok.
- **15 süreçten 13'ü ilerledi, biri geriledi (TEC.8), ikisi yerinde (MAN.1, MAN.4).** Hepsi Seviye 1'de.
- **Seviye 2 eşiği dört süreçte teşhis olarak geçildi, ama beyan edilmiyor.** Bu süreçler TEC.2, TEC.3, TEC.9 ve TEC.11. Dördünde de kabule giden kanıtta bu denetimin bulduğu bir eksik var (§3.1).
- **En büyük engel artık belge değil, yönetim arayüzü.**
  - Durum raporu 2 ve 3 Üst Yönetim'e iletilmedi.
  - Üst Yönetim'in vermesi gereken kaynak, bütçe ve risk kabulü kararları Bilgi İşlem'de kaldı (`KR-139`).
  - Bu engel otomatik denetimle kalkmaz; Üst Yönetim'in teyidiyle kalkar (M-01).
- **Aynı örüntü ikinci modülde yinelendi:**
  - kabul kanıtının bir parçası (entegrasyon raporu) kabul edilen sürüme bağlanmadı;
  - SYG baseline'ı kabulde yazılmadı;
  - ürün hataları sınıf yerine örnek düzeyinde düzeltildi.
- **UAT'de sunucu yapılandırması kayıtla ayrışıyor.** Elle yapılan üç işlemde yazılı adım gerçekleşmedi. Yeniden başlatma iki haftadır bekliyor.
- **Yeni düzeltici iş planı: 11 iş** (#486–#496), §6. Dört bulgu bu PR'da giderildi ve kalıcı denetime bağlandı (§4 sonu).

---

## 3. Derecelendirme tablosu

| Süreç | 12.11 PA 1.1 / 2.1 / 2.2 → Sv | 09.12 PA 1.1 / 2.1 / 2.2 → Sv | Eğilim | Ek |
|---|---|---|---|---|
| MAN.1 Proje planlama | L / L / L → 1 | L / L / L → **1** | = | A |
| MAN.2 Proje değerlendirme ve kontrol | L / L / L → 1 | L+ / L / L+ → **1** | ↑ | A |
| MAN.4 Risk yönetimi | L / L / L → 1 | L / L / L → **1** | = | A |
| MAN.5 Konfigürasyon yönetimi | L / L / L− → 1 | L+ / L+ / L → **1** | ↑ | A |
| MAN.6 Bilgi yönetimi | L / L / L → 1 | L+ / L / L → **1** | ↑ | A |
| MAN.8 Kalite güvence | L+ / L+ / L → 1 | L+ / L+ / L+ → **1** | ↑ | B |
| TEC.2 Paydaş ihtiyaç ve gereksinimleri | L+ / L / L+ → 1 | L+ ¹ / L+ / L+ → **1** | ↑ | B |
| TEC.3 Sistem/yazılım gereksinimleri | L+ / L+ / L+ → 1 | L+ ¹ / L+ / L+ → **1** | = | B |
| TEC.5 Tasarım tanımlama | L+ / L / L− → 1 | L+ / L+ / L → **1** | ↑ | B |
| TEC.7 Gerçekleştirme | L+ / L / L → 1 | L+ / L+ / L → **1** | ↑ | B |
| TEC.8 Entegrasyon | L+ / L / L → 1 | L+ / L / L− → **1** | ↓ | C |
| TEC.9 Doğrulama | L+ / L+ / L → 1 | L+ ¹ / L+ / L+ → **1** | ↑ | C |
| TEC.10 Geçiş | L+ / L / L → 1 | L+ / L+ / L+ → **1** | ↑ | C |
| TEC.11 Geçerleme | L+ / L / L → 1 | L+ ¹ / L+ / L → **1** | ↑ | C |
| TEC.13 Bakım | L / L− / L− → 1 | L+ / L / L → **1** | ↑ | C |

¹ Ekin teşhisi F (TEC.2, TEC.3) veya F− (TEC.9, TEC.11); ana rapor L+'ya düzeltti, gerekçe §3.1.

### 3.1 Seviye 2 teşhisi neden beyan edilmiyor?

| Süreç | Ekin teşhisi | Ana rapordaki engel | Kalkma koşulu |
|---|---|---|---|
| TEC.2 | F / L+ / L+ | İK'nın imzalayacağı kabul formunda T-10 başlığı #425 öncesi anlamı taşıyor (B-04). İK onaylarının 8/8'i Bilgi İşlem aracılığıyla kayda girdi (B-06) | #486; T2'de İK'nın kendi kanalından onay |
| TEC.3 | F / L+ / L+ | SYG-PERS'e kabulde baseline yazılmadı (B-07; T3'te de aynı, #217). Süreç bunu kendisi değil, bu denetim buldu. Belgenin ilk satırı 22 gün bozuk kaldı | Bu PR'da düzeltildi ve CI'a bağlandı; T2 kabulünde kendiliğinden yazılması |
| TEC.9 | F− / L+ / L+ | Kabul edilen sürümün performans raporu taslak numarasında (0.5; C-08). Kabul kriterinde eşik olan iki SYG dar kanıtla "Test" sayılmıştı (B-09) | #486, #496 |
| TEC.11 | F− / L+ / L | Adaydan sonra `main`'e gelen iki düzeltme (#469 ürün hatası, #473 güvenlik) değerlendirilmeden kabul verildi (C-02). Kabul formu imzasız ve teyit kanıtı üreten birimde (C-13) | #486; bağımsız teyit |

**Sonuç:** Dört süreçte de PA 1.1'in F olması için gereken "çıktının kendiliğinden, eksiksiz ve kabul edilen sürüme bağlı üretilmesi" T1'de tam gerçekleşmedi. Eksikleri süreç değil denetim buldu. T2 kabulünde aynı çıktılar denetimden önce eksiksiz üretilirse, 33020'ye göre süreklilik kanıtı oluşur. Bu kanıt bağımsız bir teyitle (Kalite Uzmanı veya Üst Yönetim) birleşince Seviye 2 beyan edilebilir.

**Seviye 2'ye en yakın:** TEC.3, TEC.9, TEC.11, TEC.2.

**Uzak kalan:** yönetim süreçleri (MAN.1, MAN.2, MAN.4). Bunlarda engel bir belge değil, RACI'deki A rolüne giden karar yolu (M-01).

---

## 4. Bulgular

Bulguların ayrıntısı eklerdedir. Burada önem sırasıyla birleştirilmiş hâlleri var; her biri §6'daki bir işe bağlıdır.

### M-01 — Üst Yönetim arayüzü işlemiyor · **Yüksek**
Durum raporu 2 ve 3 Üst Yönetim'e iletilmedi. Rapor 3'ün Üst Yönetim'den istediği kararları `KR-139` Bilgi İşlem olarak verdi: üretim altyapısı tarihi ve bütçe, R-09'un yeniden puanlanıp kabulü, sıradaki modül. RACI'de bunların A'sı Üst Yönetim ve İK'dır. 12.11 M-12'de istenen imza ertelemesi teyidi de gelmedi. *(Ek A A-01, A-13; Ek C C-13)* → **#487**; durum raporu 4 iletim talebiyle (bu PR)

### M-02 — T1 entegrasyon raporu kabul edilen sürüme bağlanmadı · **Yüksek**
Rapor `6dbe9d5`'te kaldı. `v0.3.0`'a kadar 81 `src` dosyası değişti; altıncı LOGO tablosu, #422/#423/#477 ve TLS sapması raporda yok. T3'teki YB-07'nin aynısı: kural YAKLAŞIM'da var, sürüm kontrol listesinde adımı yok. *(Ek C C-01)* → **#488**

### M-03 — Kabul kanıtında dört eksik · **Orta**
Dört eksik şunlar:
- Adaydan sonra `main`'e gelen #469 ve #473 için değerlendirme kaydı yok.
- İK'nın imzalayacağı formda T-10 başlığı eski anlamda.
- Performans raporu 0.5'te.
- Word formun oturumdan sonraki son düzenlemesi kayıtlı değil.

Veri veya yetki etkisi yok, ama İK kabul ettiği sürümdeki bilinen sorunu bilmeden kabul verdi. *(Ek B B-04, B-14; Ek C C-02, C-08, C-12)* → **#486**

### M-04 — Gereksinim ve karar belgelerinde kabulden geçen hatalar · **Orta** — *bu PR'da giderildi*
Üç hata, PR incelemesinden, CI'dan, provadan ve kabul PR'ından geçti:
- SYG-PERS'in ilk satırı #427'den beri bozuktu.
- Kabulden sonra SYG-PERS'e baseline yazılmamıştı; "Kaynak" satırı #432'yi anmıyordu.
- Karar defterinde KR-146/KR-147'nin durumları yer değiştirmişti.

*(Ek B B-07, B-08, B-11)* → **bu PR:** üçü düzeltildi. İki kalıcı denetim eklendi:
- belge tutarlılığı kural 13 (ilk satır başlık);
- izlenebilirlik denetimi 6 (kabul edilen modülün SYG baseline'ı).

"Değiştirildi →" tutarlılığı ise **#495**'e bağlandı.

### M-05 — Sunucuda elle yapılan işlemler doğrulanmıyor · **Orta**
Elle yapılan üç işlemde yazılı adım gerçekleşmedi:
- 13.11: sır kopyası karşılaştırılmadan silindi;
- 01.12: runbook adım 5 atlandı, nginx eski sertifikayı sundu;
- 07.12: `docker restart` sonrası izin listesi yeniden ayrıştı.

A6 yalnızca kurulum betiğinde çalışıyor. UAT 25.11'den beri yeniden başlatma bekliyor (konfigürasyon denetimi D-14, **uygunsuz**). Yenileme yapılandırması kancasız. *(Ek A A-04, A-05; Ek C C-04, C-11; konfigürasyon denetimi B-1)* → **#490**, **#477**

### M-06 — Takvim kayması ve olaylar risk defterine geç ve eksik işleniyor · **Orta**
- 23–27.11 haftası geçtikten 10 gün sonra plana işlendi.
- PV1 ("İK UAT için zaman ayırabilecek") yanlış çıktı; R-15 güncellenmedi.
- T1 çevrimi 50 gün sürdü (T3: 20).
- Beş olay deftere girmedi: #450, #423, #477, `KR-151`/`KR-152`, #478–#484.

*(Ek A A-02, A-03, A-08)* → **#489**; R-15, PV1 ve dönem olayları bu PR'daki risk gözden geçirmesinde

### M-07 — Ürün hatalarında sınıf yerine örnek düzeltiliyor · **Orta**
#357 → #419 ve #373 → #469: ilk düzeltme tek ekranı ya da tek yolu kapattı, aynı sınıf başka yerde yeniden çıktı. Kalıcı önlem (lint, ortak kanca) ancak ikinci tekrarda geldi. *(Ek B B-13; Ek C C-03)* → **#491**

### M-08 — Otomatik denetimler biçimi sınıyor; anlam yine kaçıyor · **Orta**
- `İncelenen:` satırı 46 PR'da aynı kalıp metin (B-01).
- K-38 üç kez ihlal edildi (B-02).
- `KR-148` bir ADR kararını tersine çevirdi ama sınıflandırılmadı; CI yalnızca bir ifadeyi arıyor (B-10).
- Geçmiş tablolarında sürüm tekrarı var (B-12).

12.11 M-06'nın devamı. *(Ek B B-01, B-02, B-10, B-12)* → **#494**, **#495**

### M-09 — `main` izlemesinin ve betik sınamasının sınırları · **Orta**
- Eski bir commit'in elle iptali yanlış alarm açtı (#483, #484).
- `startup_failure` 6 sa 39 dk sonra fark edildi; `main` 38 saat doğrulanmadı.
- Tarama planın yaklaşık yarısı kadar çalıştı.
- Dört betik kusuru ilk canlı kullanımda bulundu; betiklerin uçtan uca sınaması yok.

*(Ek C C-05, C-06)* → **#492**, **#493**

### M-10 — Düşük bulgular · **Düşük**
Ölçütler dönem içinde ölçülmüyor (B-03). Onay satırı yorum düzenlenerek eklenebiliyor (B-05). Eşik testleri dar (B-09). Kabul dönemi için bakım eğilim raporu yok (C-07). Hedef çözüm süreleri tanımsız (C-09). Üretim geçişinde yinelenecek kabul kontrolleri listelenmemiş (C-10). *(Ek B, Ek C)* → **#496**

**Bu PR'da yapılan düzeltmeler:**
- SYG-PERS 0.36: bozuk ilk satır; baseline `v0.3.0`; "Kaynak" satırına #432; eleman tablosuna SYG-PERS-080 (M-04).
- Karar defteri 5.36: KR-146 "Yürürlükte", KR-147 "Değiştirildi → `KR-148`" (M-04, B-11).
- Kalıcı denetimler: belge tutarlılığı kural 13; izlenebilirlik denetimi 6. Sürüm kontrol listesi 1.5'te B2'ye SYG baseline adımı eklendi (M-04).
- Konfigürasyon öğeleri 1.15 ve bilgi kayıt defteri 1.18: TLS yenilemesinin sunucu konumları, `.githooks/`, md2docx (A-05, A-09; konfigürasyon denetimi B-2, B-3).
- Kabul formu kaydı 1.1: T-10 notu (M-03; ıslak imzadan önce İK'ya gösterilir).
- Risk defteri, durum raporu 4, kapanış gözden geçirmesi ve alınan dersler, öz değerlendirme tablosu 0.6, proje planı.

---

## 5. 12.11 bulgularının durumu

| Bulgu | İş | Durum | Kanıt |
|---|---|---|---|
| M-01 UAT sır kopyası, yeniden başlatma, TLS | #386 | ⚠️ Kısmen: üç madde zamanında yapıldı (TLS bitişten 15 gün önce); iki adım yazıldığı gibi gerçekleşmedi, yeni bir yeniden başlatma bekliyor | → M-05, #490 |
| M-02 Değişiklik taleplerinde İK onayı | #387 | ✅ Etkili: rol CI'da, birleştirme sonrası denetim var; dönemin üç PG talebinde İK onayı önce | Ek B §1.2 |
| M-03 T1 kabul aşamasının planlanması | #388 | ✅ Etkili: doğrulama raporu, G2, prova, ön deneme, kabul; istisna entegrasyon raporu | → M-02, #488 |
| M-04 ADR güncelliği | #389 | ⚠️ Büyük ölçüde: dizin, başlık, tahsis CI'da ve tuttu; `KR-099` sınıflandırması ifade arıyor | → M-08, #495 |
| M-05 Yönetim çıktıları | aynı PR | ⚠️ Plan, öğe listesi, defter dönem içinde güncellendi; durum raporu iletilmedi, risk olayları eksik | → M-01, M-06 |
| M-06 PR şablonu ve CI | #390 | ⚠️ Kısmen: DoD 48/48 tam, boyut denetimi düzeldi; inceleme notu kalıplaştı | → M-08, #494 |
| M-07 Dağıtım betiği ve ortam dosyaları | #391 | ✅ Etkili: 5 kurulumda A6 betikle kayıtlı; sınırı yalnızca kurulumda çalışması | → M-05, #490 |
| M-08 Belge içerik tutarlılığı | #392 | ⚠️ Kısmen: PG §2 CI'da ve tuttu; SYG başlığı ve TEC.8 §2 yeniden bayatladı, düzeltirken yeni sayım hataları girdi | → M-02, M-04 |
| M-09 Bakım eğilim raporu, Dependabot | #393 | ✅ Etkili: etiket 19/19, npm eşiği #473'ü aynı gün yakaladı; kabul dönemi raporu yok | → M-10, #496 |
| M-10 UAT geri dönüş yordamı | #394 | ✅ Etkili: canlı prova adayla aynı pencerede, kendi kusurunu (#444) buldu | → M-09, #493 |
| M-11 Geri yön kapsamı, kaçan hatalar | #395 | ⚠️ Kısmen: geri yön kök nedeni giderildi; iki hata önceki örnek düzeltmelerinin sınıfından | → M-07, #491 |
| M-12 İmza ertelemesinin teyidi | durum raporu 3 | ❌ Teyit gelmedi | → M-01, #487 |

**T3 alınan dersleri (D-01…D-08)** T1'de uygulandı; ayrıntı kapanış gözden geçirmesi §4'te. Biri kısmen tuttu: D-07 (ortak belgeye dokunan PR'lar sırayla açılır). #472'de çakışma yaşandı.

---

## 6. Düzeltici iş planı

| # | İş | Bulgu | Öncelik | Issue |
|---|---|---|---|---|
| 1 | Üst Yönetim arayüzü: durum raporu iletimi ve RACI A teyidi | M-01 | Yüksek | #487 |
| 2 | T1 entegrasyon raporunun `v0.3.0`'a bağlanması; kontrol listesi ve CI | M-02 | Yüksek | #488 |
| 3 | Kabul kanıtı: adaydan sonraki düzeltmeler, form başlıkları, rapor sürümü | M-03 | Orta | #486 |
| 4 | Takvim kayması taraması; issue formlarında risk alanı | M-06 | Orta | #489 |
| 5 | UAT: elle işlemlerin doğrulaması, yeniden başlatma, TLS kancası | M-05 | Orta | #490 (#477 ile) |
| 6 | Ürün hatalarında sınıf taraması | M-07 | Orta | #491 |
| 7 | `main` doğrulama izlemesi | M-09 | Orta | #492 |
| 8 | Kurulum ve geri dönüş betiklerinin CI'da sınanması | M-09 | Orta | #493 |
| 9 | İnceleme notu ve K-38 | M-08 | Orta | #494 |
| 10 | Karar ve geçmiş tablosu tutarlılığı denetimleri | M-08 | Orta | #495 |
| 11 | Düşük bulgular: ölçüm, onay zamanı, eşik testi, bakım | M-10 | Düşük | #496 |

**Sıra önerisi:**
- **#490'ın yeniden başlatma adımı hemen yapılır** (kullanıcı onayıyla, mesai dışı). Kanca adımı bir sonraki sertifika yenilemesinden (≈30.01.2027) önce yapılır.
- **#487 durum raporu 4 ile birlikte yürür.** T2'nin önceliği ve takvimi Üst Yönetim'in teyidine bağlıdır.
- **#486, ıslak imzadan önce kapanır.**
- **#488, #491 ve #495 T2'nin ilk PR'ından önce kapanır.** Üçü de T1'de ikinci kez tekrar eden bulgulardır.
- Kalanlar T2 boyunca sürekli iyileştirme olarak yürür.

---

## 7. Güçlü yönler

- **Kabul döngüsü baştan sona işledi.**
  - T3'in dersleri (D-01 prova ve ön deneme adaydan önce, D-03 planın ekranda denenmesi, D-04 kontrol listesi, D-08 farklı birimlerden katılımcı) uygulandı.
  - Tek aday, kabulde sıfır hata.
- **Doğrulama kanıtı kabul edilen adaya bağlandı (TEC.9):**
  - rapor 2.0–2.2, G2'nin yeniden kaydı;
  - etiketten hemen sonra CI kanıt özeti;
  - 80/80 SYG kanıtlı.
- **Düzeltici işler hızlı ve kalıcı denetimle kapanıyor.**
  - 12.11 planı 10/10 kapandı (medyan 1,70 gün).
  - Dönemde kendi bulunan dört düzeltici iş aynı gün CI'a bağlandı.
  - Her yeni kural kendini uymayan bir örnekle sınıyor.
- **Disiplin:**
  - 48/48 PR'da onay birleştirmeden önce verildi;
  - kırmızıyla birleştirme 0 (K5);
  - DoD 48/48 tam;
  - hata kayıtlarının 19/19'unda etiketler eksiksiz.
- **Geri dönüş gerçekten sınandı:** canlı prova adayla aynı pencerede yapıldı (4 dk 15 sn) ve kendi kusurunu buldu.
- **Kabul öncesi plan–kod–gereksinim karşılaştırması işe yaradı:** iki gereksinim–test farkını ve bir ürün hatasını oturumdan önce yakaladı (#419, #420).

---

## 8. Sonraki denetim

Bir sonraki denetim T2 geliştirme sonunda yapılır. O denetimde ilk bakılacaklar:
- **§6'daki işlerin durumu ve etkinliği.** Özellikle #487'de Üst Yönetim teyidi alındı mı ve karar yolu RACI'ye döndü mü?
- **T1'de iki kez tekrar eden üç örüntü T2'de üçüncü kez çıktı mı?** Bunlar entegrasyon raporu (#488), SYG baseline (izlenebilirlik denetimi 6) ve sınıf düzeltmesi (#491).
- **Yönetim çıktıları dönem içinde mi üretildi?** Durum raporu 5 ve iletimi, risk olayları, takvim taraması (#489).
- **Seviye 2'ye en yakın dört süreçte (TEC.2, TEC.3, TEC.9, TEC.11) çıktılar denetimden önce ve eksiksiz mi üretildi?**

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-12-09 | 1.0 | İlk sürüm (#485) | Bilgi İşlem |
