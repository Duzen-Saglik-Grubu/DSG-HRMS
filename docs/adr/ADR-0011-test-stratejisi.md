# ADR-0011 — Test Stratejisi ve Kalite Kapıları

**Durum:** Kabul Edildi; §7 Veri sütunu → ADR-0018
**Tarih:** 2026-09-06
**Karar defteri karşılığı:** `KR-024`, `KR-111` (§6 tanımı), `KR-057`, `KR-096`, `KR-108`, `KR-149` (§6 A5 istisnası)
**İlgili süreç:** TEC.9 (Doğrulama), MAN.8 (Kalite Güvence)

---

## Bağlam

Kurumun gereksinimi: *"Hem frontend hem backend tarafında her modül için mutlaka unit
test ve integration testlerimiz olacak."*

Bu hedef doğrudur, ancak "her şeyi test et" olarak uygulanırsa iki bilinen sonuç doğar:
ya anlamsız testler yazılır (kapsam yüzdesi için `getter` testleri), ya da hedef
karşılanamaz ve zamanla terk edilir.

Ayrıca TEC.9 (Doğrulama) Seviye 2 kapsamındadır: denetimde sorulan soru "test yaptınız
mı" değil, **"tanımlı bir yaklaşımınız ve uygulanan bir eşiğiniz var mı"** olacaktır.

## Karar

### 1. Test piramidi ve hedefler

| Katman | Kapsam | Hedef | Araç |
|---|---|---|---|
| **Domain birim testi** | İş kuralları: izin hakedişi, kıdem, çalışma takvimi, döngü kontrolü, tarih aralığı çakışması | **≥ %90 satır kapsamı** | xUnit + Shouldly |
| **Application birim testi** | Kullanım senaryoları, doğrulama, yetki kararları | ≥ %80 | xUnit + NSubstitute |
| **API entegrasyon testi** | Uç noktalar, gerçek veritabanı, kimlik doğrulama, yetki | Her modülün ana akışları | `WebApplicationFactory` + **Testcontainers** |
| **Frontend birim testi** | Bileşenler, kancalar (hooks), form doğrulama | ≥ %70 | Vitest + React Testing Library |
| **Uçtan uca test** | Kritik kullanıcı akışları | 5–8 senaryo | Playwright |

**Genel kapsam eşiği: %75.** Domain katmanı için ayrıca %90 eşiği uygulanır.

> Kapsam yüzdesi bir **taban**tır, hedef değil. Yüksek kapsamlı ama zayıf test,
> düşük kapsamlı iyi testten kötüdür. Kod gözden geçirmede testin *neyi* doğruladığına
> bakılır.

### 2. Zorunlu test türleri — her modülde

Bir modül, aşağıdakiler yazılmadan "tamamlandı" sayılmaz (MAN.8 Definition of Done):

1. **İş kuralı birim testleri** — sınır durumlar ve hata durumları dâhil.
2. **API entegrasyon testleri** — ana akış + doğrulama hataları.
3. **Yetki sızıntısı testi** — kapsam dışı bir kaydın kimliğiyle yapılan istek `404`
   dönmelidir (ADR-0007 §3). **Bu test atlanamaz.**
4. **Maskeleme testi** — modülün ürettiği log ve denetim kayıtlarında kişisel veri
   düz metin olarak bulunmamalıdır (ADR-0009 §4).
5. **Frontend bileşen testleri** — form doğrulama ve hata gösterimi.

### 3. Entegrasyon testlerinde gerçek veritabanı

**EF Core In-Memory sağlayıcısı kullanılmayacaktır.** Gerekçe: gerçek veritabanı
davranışını taklit etmez — kısıtları, `EXCLUDE` kurallarını, eşzamanlılık denetimini,
Türkçe sıralamayı ve işlem semantiğini uygulamaz. Geçen bir test, üretimde başarısız
olan koda güven verir.

Bunun yerine **Testcontainers** ile her test koşumunda gerçek bir PostgreSQL
konteyneri ayağa kaldırılır. Migration'lar da bu veritabanı üzerinde çalışır; böylece
**migration'ların kendisi de test edilmiş olur**.

### 4. Dış sistemler test edilirken

| Sistem | Test yaklaşımı |
|---|---|
| **LOGO / MSSQL** | Sahte (fake) `ILogoPersonnelSource` uygulaması. Ayrıca **şema sapma testi** ayrı bir kategori olarak, gerçek LOGO'ya karşı ve **yalnızca okuma** yaparak çalışır |
| **NetGSM (SMS)** | Sahte HTTP yanıtları; tüm hata kodları kapsanır. **Gerçek SMS gönderilmez** |
| **SMTP** | Sahte gönderici; gerçek e-posta gönderilmez |
| **NAS / dosya** | Geçici dizin üzerinde çalışan uygulama |
| **ClamAV** | Test konteyneri veya sahte tarayıcı |

**Kural:** Hiçbir otomatik test gerçek bir personele SMS veya e-posta göndermez.

### 5. Test verisi

- Testlerde **gerçek personel verisi kullanılmaz**; üretici (builder) desenleriyle
  sentetik veri üretilir.
- Testler birbirinden bağımsızdır ve **sırasız** çalışabilir; ortak duruma dayanmaz.
- Her test kendi verisini kurar ve temizler.

### 6. Kalite kapıları (CI)

**Tanım (15.10.2026, `KR-111`):** Kalite kapısı, PR'da veya `main`'de çalışan, başarısızlığı
birleştirmeyi durduran ya da `[HATA]`/`[DÜZELTİCİ]` issue'su açan otomatik denetim ve
`KR-096` onay yorumudur. Kapıların **tek listesi bu bölümdür**; başka belgeler kapı sayısı
vermez, buraya atıf yapar (18.09 gözden geçirmesi BULGU-10: üç belge 8, 11 ve 12 kapı
sayıyordu).

> **Sunucu tarafı zorlama yoktur.** GitHub Free planında özel depoda dal koruma kuralı
> tanımlanamaz (`KR-054`, `KR-055`; risk `R-16` kabul edildi). "Birleştirmeyi durdurur",
> sunucunun uyguladığı bir engel değil, **uzlaşmadır**: kırmızı kapısı olan PR birleştirilmez
> (CONTRIBUTING §5). Uzlaşmanın tutulduğu sonradan, tespit edici olarak denetlenir (B
> tablosu) ve atlatılan kapı issue olarak kayda geçer. Kırmızıyla birleştirilen PR sayısı
> kalite güvence ölçütü K5'tir (MAN.8 YAKLAŞIM §2.5).

**A. PR'da çalışanlar — başarısızlık birleştirmeyi durdurur.** `ci.yml` ve
`api-contract-check.yml` `main`'e gelen her commit'te de çalışır. `ci.yml` ayrıca her sabah mesai öncesi `main`'de zamanlanmış çalışır (B7).

| # | Kapı | Kural | Yer |
|---|---|---|---|
| A1 | Derleme ve statik analiz | Uyarı yok (`TreatWarningsAsErrors`, .NET analiz kuralları); NuGet güvenlik denetimi derlemede | `ci.yml` · `build-and-test` |
| A2 | Biçim (backend) | `dotnet format` temiz | `ci.yml` · `build-and-test` |
| A3 | Backend testleri | Birim, entegrasyon ve mimari testlerinin tamamı geçer. Mimari testi şunları denetler: katman ve modül sınırları (ADR-0002, ADR-0016); uç nokta yetkisi; veri sınıflandırması; **geri yön kapsamı**, yani her parametre, izin ve uç noktanın onaylı bir SYG'ye dayanması (`ParameterCatalogScopeTests`, `RequirementBackwardScopeTests`; #211, #395); 1–3 karakterlik `ShouldNotContain` iddialarının gerekçesi (`ShortSubstringAssertionTests`, #404); günlük şablonunda hassas adlı yer tutucuya maskelenmemiş değer verilmemesi (`LogTemplatePersonalDataTests`, #464); tip, üye ve parametre adlarının ASCII olması (`AsciiIdentifierTests`, #465) | `ci.yml` · `build-and-test` |
| A4 | Kapsam eşiği (backend) | Genel %75, Domain %90 (`coverage-check.sh`) | `ci.yml` · `build-and-test` |
| A5 | Ön yüz bağımlılık güvenliği | `npm-audit-gate.mjs --audit-level=moderate`: orta ve üstü açık yok (`KR-143`, #393; 14.11.2026'ya kadar yüksek ve üstü). Tek istisna `.github/npm-audit-exceptions.json`'daki süreli kayıttır: yamasız, kritik olmayan, üretimde bulunmayan açık için en çok 31 gün; süresi geçen veya bayat istisna da kapıyı düşürür (`KR-149`, #434) | `ci.yml` · `frontend` |
| A6 | Biçim (ön yüz) | Prettier temiz | `ci.yml` · `frontend` |
| A7 | Kurumsal logo tek kaynak | Web imajındaki logo depodaki asıl dosyayla aynı (`brand-asset-check.mjs`) | `ci.yml` · `frontend` |
| A8 | Lint | ESLint; uyarı da kabul edilmez (`--max-warnings 0`) | `ci.yml` · `frontend` |
| A9 | Tip denetimi | TypeScript hatasız | `ci.yml` · `frontend` |
| A10 | Ön yüz testleri ve kapsam | Tamamı geçer; kapsam ≥ %70. Depodaki TypeScript ve JavaScript tanımlayıcılarının ve kod dosyası adlarının ASCII olması da burada sınanır (`asciiIdentifiers.test.ts`, #465) | `ci.yml` · `frontend` |
| A11 | Ön yüz derleme | Üretim derlemesi başarılı | `ci.yml` · `frontend` |
| A12 | Üretilen API tipleri | OpenAPI belgesinden yeniden üretilen tipler depodakiyle aynı | `ci.yml` · `frontend` |
| A13 | Migration kontrolü | Bekleyen model değişikliği yok | `ci.yml` · `migration-check` |
| A14 | Bağımlılık güvenliği (backend) | Geçişli bağımlılıklar dâhil açıklı paket yok | `ci.yml` · `dependency-security` |
| A15 | Konteyner taraması | `trivy`: API ve web imajında yaması yayımlanmış kritik veya yüksek açık yok | `ci.yml` · `container-scan` |
| A16 | Sır taraması | `gitleaks` temiz (ADR-0008 §3) | `ci.yml` · `secret-scan` |
| A17 | Uçtan uca testler | Playwright senaryolarının tamamı geçer (sentetik veri) | `ci.yml` · `e2e` |
| A18 | API sözleşmesi | Koddan üretilen OpenAPI belgesi depodakiyle aynı (ADR-0010 §1) | `api-contract-check.yml` |
| A19 | Denetim kurallarının öz sınaması | Şu kurallar örnek girdilerle, uymayan örnekler dâhil sınanır: başlık (`title-format-test.mjs`), dal adı (`branch-name-test.mjs`), değişiklik talebi onayı (`change-request-approval-test.mjs`), PR disiplini (`pr-discipline-test.mjs`), sağlık taraması kayıt seçimi (`health-sweep-issues-test.mjs`), hata kaydı ve bütün issue etiketleri (`issue-labels-test.mjs`), `main` kırmızı kayıt kuralı (`main-failure-rules-test.mjs`, #492), zamanlanmış çalışma sıklığı ölçümü (`schedule-frequency.mjs --self-test`, #492) | `pr-traceability-check.yml` |
| A20 | Gereksinim izlenebilirliği | PG → SYG → test zinciri; SYG §8 tablosu ve izlenebilirlik matrisi SYG §4 ile aynı eşlemeyi gösterir; kabul raporu olan modülün SYG'sinde baseline yazılı (#485) | `pr-traceability-check.yml` · `requirement-traceability-check.mjs` |
| A21 | Belge tutarlılığı | (1) "Son güncelleme" geçmişin son satırından eski değil; (2) SYG §1 sayımları §4 ve §5 ile aynı; (3) ADR dizini, başlık karar listesi ve `KR-099` sınıfı (#389); (4) SYG §2.5 her SYG'yi tahsis eder, §2.2 ve §2.5'teki yollar depoda var (#389); (5) PG §2 değişiklik talebi sayısı geçmişle aynı (#392); (6) **bu liste**: her iş akışı dosyası, iş akışlarının çağırdığı her betik ve npm eşiği burada yazılı (#413); iş akışlarındaki her zamanlama (`cron`) burada yazılı ve burada yazılan her zamanlama bir iş akışında var (#500); (7) belge ve betiklerde compose ile yeniden başlatma (`restart`) yok, `up -d` kullanılır (#423); (8) belgelerde sunucuda çalıştırılan yollar (`/opt/dsg-hrms/…`) `deploy-uat.sh`'nin aktardığı dizinlerde (#446); runbook'un "Yer" tablolarındaki her sunucu yolu, kendisi ya da uygulama dizini dışındaki üst dizini, öğe listesinde veya bilgi defterinde (#490); (9) MAN.8 kural denetim envanteri CONTRIBUTING'in numaralı her bölümünü kapsar, anılan kapılar (yönetim kuralları dahil) bu listede (#72, #487); (10) yaşayan her belgede "Son güncelleme" ve değişiklik geçmişi var, tarihli kayıt ve raporlar, şablonlar ve ADR'ler muaf (#465); (11) veri dosyaları (`.xlsx`, `.csv`, `.docx` …) yalnızca `docs/33061/<süreç>/kayitlar/` altında (#465); (12) belge ve betiklerdeki her `certbot certonly` komutu `--deploy-hook` içerir (#386); (13) her belge `# ` başlığıyla başlar; betikle yapılan bir düzenlemenin dosya başına yazdığı metin yakalanır (#485); (14) durum raporlarının en yenisi dışındakilerde iletim tarihi var (#487); (15) her `vX.Y.0` etiketini ve commit'ini bir entegrasyon raporunun "Entegre edilen sürüm" satırı anar, SYG'deki şema denetiminin LOGO tabloları TEC.8 YAKLAŞIM §2'de; etiketler adımda çekilir (#488); (16) "Değiştirildi → KR-x" diyen kararı KR-x anar; değişiklik talebiyle gelen ya da değiştirilmiş kararı anan ADR geçmiş satırının kararı `KR-099`'a göre sınıflandırılmış; geçmiş tablolarında sürüm tekil ve artan (onay satırı hariç), tarih azalmıyor; SYG başlığının "Kaynak" satırı PG §2 talepleriyle, "Tasarım" satırı §2.5'in ADR'leriyle aynı (#495); (17) kabul raporu, son adaydan rapor tarihine kadar `main`'e gelen ve uygulama kaynağını (`src/`, testler hariç) değiştiren her `fix`/`feat`/`perf` commit'ini anar; kabul planında ve raporunda anılan tarihli raporlar 1.x; 11.12.2026'dan sonraki kabul formlarında teyit maddesi başlıkları plandaki "Konu" ile aynı; adım tam geçmişi çeker (#486); (18) 12.12.2026'dan sonraki durum raporunda K1–K6 yöntem satırı (`qa-metrics.mjs`, #496); (19) TEC.9 ve TEC.11 raporlarında üretim geçişinde yinelenecek denen her SYG TEC.10 YAKLAŞIM §8 listesinde (#496); (20) KR-161'den itibaren kararın kaynağında RACI §3.2 satırı ve karar veren rol; karar veren A değilse "Teyit bekliyor" ya da tarihli teyit, bekleyen karar sonraki durum raporunda; risk kabulünde A önceki puana göre (#487); (21) bu tablonun satırlarında madde numaraları 1'den ardışık; yeni madde satırın sonuna eklenir (#487) | `pr-traceability-check.yml` · `doc-consistency-check.mjs` |
| A22 | PR başlığı | Conventional Commits (CONTRIBUTING §5.1); özet küçük harfle başlar, sonunda nokta yok (§4; `subjectProblems`, #465). Aynı işlev yerel `commit-msg` kancasında da çalışır | `pr-traceability-check.yml` · Denetle |
| A23 | Milestone | PR'a milestone atanmış; `Closes` ile kapatılan issue PR'la aynı milestone'da, `Refs` ile bağlanan issue'nun milestone'u var (#438) | `pr-traceability-check.yml` · Denetle; kural `pr-rules.cjs` |
| A24 | Issue bağlantısı | `Closes #` veya `Refs #` var ve doldurulmuş | `pr-traceability-check.yml` · Denetle |
| A25 | Dal adı | CONTRIBUTING §3 önekleri; bağlı issue numarası | `pr-traceability-check.yml` · Denetle |
| A26 | Değişiklik talebi onayı | Kapatılan issue değişiklik talebiyse `tarih — rol — kanal` biçiminde paydaş onayı kayıtlı; PG veya İK kararı değişiyorsa onaylayan rol İK, kapsam değişiyorsa Üst Yönetim (TEC.2 YAKLAŞIM §4.1; `change-request-rules.cjs`, #387) | `pr-traceability-check.yml` · Denetle |
| A27 | Etiketler | PR'da `tur:` ve `surec:`; kapatılan issue'da `tur:` | `pr-traceability-check.yml` · Denetle |
| A28 | Atlanamaz tamamlanma maddeleri | "Yetki sızıntısı testi" ve "Maskeleme testi" işaretli ya da üstü çizili ve gerekçeli (`pr-rules.cjs`) | `pr-traceability-check.yml` · Denetle |
| A29 | PR boyutu | Üretilen dosyalar hariç 1.500 satırı aşan PR'da `Boyut gerekçesi:` var | `pr-traceability-check.yml` · Denetle |
| A30 | Gereksinim belgesinde geçmiş satırı | PG, SYG veya izlenebilirlik matrisi değiştiyse o belgenin değişiklik geçmişine yeni satır eklendi (#235) | `pr-traceability-check.yml` · Denetle |
| A31 | Örnek ortam dosyaları, geçici yığınlar, sağlık ucu bekleme ve kurulum disk koruması | Compose'un kullandığı her değişken örnek ortam dosyasında ve tersi; geçici yığınlar `down -v` ile kapanır (#391); betiklerde sağlık durumunu okuyan her satır (`/health/` isteği; `docker ps`/`docker inspect` ile kapsayıcı sağlığı, #441) yeniden deneme döngüsünde ya da gerekçesiyle `# tek-deneme:` işaretli (#430); betik ve iş akışlarında komut ikamesinde koşul zinciri (`$([[ … ]] && …)`) yok, `set -e` koşul yanlışken mesajsız durdurur (#444); `deploy-uat.sh` boş alan eşiğini kaynak aktarımından önce denetler, saklama kuralı dışındaki imajları siler, derleme önbelleğini sınırlar ve disk doluluğunu A6 sonucuna yazar (#450); kurulum, geri dönüş ve doğrulama (`verify-uat.sh --record`) betikleri "Dağıtan"ı `HRMS_DEPLOYER`'dan alır, `git config user.name` yalnızca varsayılandır, iki kayıt satırı aynı değeri yazar (#451) (`env-example-check.mjs`) | `pr-traceability-check.yml` |
| A32 | PR gövdesi şablona uygun | Şablon başlıkları aynı sırada; şablondaki her tamamlanma maddesi metni aynen; üstü çizili madde gerekçeli; 33061 tablosu dolu (`pr-rules.cjs`, #390) | `pr-traceability-check.yml` · Denetle |
| A33 | Ekran değişikliğinde yerel deneme | Ön yüz kaynağı değişen PR'da "yerel ortamda gerçek veriyle denendi" maddesi işaretli; üstü çizilemez (`KR-145`, #395) | `pr-traceability-check.yml` · Denetle |
| A34 | Paket arşivinde yeniden deneme | Dockerfile, iş akışı ve `docker/` betiklerinde apt'yi çağıran her komut `-o Acquire::Retries=N` taşır ya da dosyada önceden `apt.conf` ayarı yazılır; `playwright install --with-deps` de bu ayardan sonra gelir (#455) (`apt-retry-check.mjs`) | `pr-traceability-check.yml` |
| A35 | YAKLAŞIM "Açık noktalar" biçimi | Her YAKLAŞIM belgesindeki "Açık noktalar" tablosunun son sütunu Durum; hücre `Açık`, `⚠️ Kısmen`, `İzleniyor`, `✅ Kapandı` veya `Kabul edildi` ile başlar; açık durumda parantezde yalnızca dayanılan issue numaraları (MAN.6 YAKLAŞIM §2.4, #408) (`open-points-check.mjs`) | `pr-traceability-check.yml` |
| A36 | Amaçlanmayan kapatma ifadesi | PR gövdesinde kapatma ifadesi (close, fix, resolve ailesi ve issue numarası) yalnızca "Bağlantılı issue" bölümünde; PR commit'lerinin mesajlarında yalnızca o bölümde kapatılan issue için, zaten kapalı issue hariç (#460) (`pr-rules.cjs`) | `pr-traceability-check.yml` · Denetle |
| A37 | Gereksinim kapatma ve kırmızı `main` | Kapatma ifadesiyle bağlanan issue `tur:gereksinim` değil; açık `[HATA] main kırmızı` veya `main doğrulanmadı` kaydı varken `feat` PR'ı, o kaydı kapatmıyorsa düşer (CONTRIBUTING §1.1, §5.2; #463) (`pr-rules.cjs`) | `pr-traceability-check.yml` · Denetle |
| A38 | Hata kaydında sınıf taraması | Kapatılan `[HATA]` (`tur:hata`) kaydının gövdesinde ya da bir yorumunda "Aynı sınıf başka nerede?" bölümü var; `Sınıf`, `Tarama`, `Kalıcı önlem` satırları dolu, "incelenecek" veya yalnızca "yok" değil (`pr-rules.cjs`, #491) | `pr-traceability-check.yml` · Denetle |
| A39 | Hata ve düzeltici kayıtta risk bağlantısı | Kapatılan `[HATA]` ve `[DÜZELTİCİ]` kaydının gövdesinde ya da bir yorumunda "Risk defteri" bölümü var; değer R-NN ise her biri risk defterinde var ve o kaydın bölümü issue'yu anar (defter PR'ın kendi hâlinden okunur); değilse `risk değil` ve gerekçesi. "yeni" kapanışta kabul edilmez (MAN.4 YAKLAŞIM §2.5; `pr-rules.cjs`, #489) | `pr-traceability-check.yml` · Denetle |
| A40 | Plan hedef tarihleri | Plan §5.2'deki kalın hedef ifadesi (`**… hedefi: <tarih>**`, `**… oturumu: <tarih>**`) tarih taşır; kabulü bekleyen aday etiketi (`vX.Y.0-rc.N` var, `vX.Y.0` yok) varsa o sürümün satırında `**Kabul oturumu: <tarih>**` yazılı (T1 dersi D-09; MAN.2 YAKLAŞIM §2.4, #489) (`plan-target-check.mjs`) | `pr-traceability-check.yml` |
| A44 | Ölçüm ve hedef süre betikleri | `qa-metrics.mjs` (K1–K6) ve `resolution-target-check.mjs` (`KR-160`) hesaplarını gerçek örneklerle sınar (#386 planlı tarih, #513 kırmızı olay ve hafta sonu); ağ kullanmaz (#496) | `pr-traceability-check.yml` |
| A41 | Kurulum ve geri dönüş betikleri | `deploy-uat.sh`, `rollback-uat.sh` ve `verify-uat.sh` değiştirilmeden geçici bir yığında çalışır; `ssh` yerel kabuğa yönlenir (`uat-local/ssh`), sunucu dizini ve sırlar çalışmaya özel üretilir. Senaryo: kurulum (sağlık beklemesi, A6, kayıt adımı, `tools` aktarımı), yeniden oluşturulan API'de doğrulama, kuru, kopyasız ve kopyalı geri dönüş, şema ilerideyken kopyasız dönüşün durması (T1 modül sonu denetimi C-05; #430, #441, #444, #446, #493) (`uat-local-test.sh`) | `ci.yml` · `uat-scripts` |
| A41 | Kurulum ve geri dönüş betikleri | `deploy-uat.sh`, `rollback-uat.sh` ve `verify-uat.sh` değiştirilmeden geçici bir yığında çalışır; `ssh` yerel kabuğa yönlenir (`uat-local/ssh`), sunucu dizini ve sırlar çalışmaya özel üretilir. Senaryo: kurulum (sağlık beklemesi, A6, kayıt adımı, `tools` aktarımı), yeniden oluşturulan API'de doğrulama, kuru, kopyasız ve kopyalı geri dönüş, şema ilerideyken kopyasız dönüşün durması, ortam dosyasındaki izin listesi değişip API yalnızca `docker restart` ile başlatıldığında doğrulamanın düşmesi (T1 modül sonu denetimi C-05; #430, #441, #444, #446, #477, #493) (`uat-local-test.sh`) | `ci.yml` · `uat-scripts` |
| A42 | Betik çalıştırma izni | Depodaki her `*.sh` dosyası git'te `100755` kipinde. `rollback-uat.sh` `100644` idi; runbook'taki `./docker/rollback-uat.sh` Linux'ta çalışmıyordu, A41'in ilk çalıştırmasında bulundu (#493) (`script-mode-check.mjs`) | `pr-traceability-check.yml` |
| A43 | İmaj çekmede yeniden deneme | İmaj kullanan her CI işi (`docker build`, `docker run`, `docker compose up`, yığın betikleri, Testcontainers ile `dotnet test`) imajları önce `docker-pull.sh` ile yeniden denemeli çeker; Testcontainers için `--testcontainers`, ryuk imajı sabit (`TESTCONTAINERS_RYUK_CONTAINER_IMAGE`). Dış adresten `curl` indirmesi `--retry` taşır (gitleaks). Docker Hub kimlik doğrulama servisi 500/504 döndürdü, `main` iki işte düştü (#513) (`docker-pull-check.mjs`) | `pr-traceability-check.yml` |

**B. `main`'de çalışanlar — tespit edici; başarısızlık issue açar.**

| # | Kapı | Neyi yakalar | Sonuç | Yer |
|---|---|---|---|---|
| B1 | Dal Koruma Denetimi | PR olmadan gelen commit; birleştirmeden önce onay yorumu olmayan PR; boyut gerekçesi gereken PR'da onay yorumunda "İncelenen:" notu olmaması (`KR-140`, #390; `pr-rules.cjs`); notun değişen alanlarla uyumsuzluğu yalnızca uyarı ve iş özeti olarak yazılır (`KR-159`, #494); değişiklik talebinin rol onayının birleştirmeden sonra yazılması (#387; `change-request-rules.cjs`); PR'ın son commit'indeki denetimlerin geçmemiş, bitmemiş veya PR denetiminin hiç çalışmamış olması, `main` kırmızıyken `feat` PR'ı birleştirilmesi, `main`'e zorla gönderim (#463); denetimin kendisinin çalışamaması | `[DÜZELTİCİ]` issue'su | `branch-protection-check.yml` (`main`'e her gönderim) |
| B2 | `main` kırmızı denetimi | `main`'de CI, API sözleşme denetimi veya Dal Koruma Denetiminin başarısız, iptal veya zaman aşımıyla bitmesi | `[HATA] main kırmızı` issue'su; kırmızıyken özellik birleştirilmez (CONTRIBUTING §1.1). Eski bir commit'in iptali veya başlayamaması (`startup_failure`), aynı iş akışı `main`'in başında doğrulanmışsa ya da sürüyorsa kayıt yerine çalışma özetine not olur (#492; `main-failure-rules.cjs`) | `main-failure-check.yml` |
| B3 | `main` sağlık taraması | `main`'in son commit'inin izlenen iş akışlarında doğrulanmaması; B2'nin kendisinin çalışmaması; hedef çözüm süresini aşan açık yüksek ve orta öncelikli hata kaydı (`KR-160`, #496; yalnızca uyarı ve çalışma özeti, `resolution-target-check.mjs`) | `[HATA]` issue'su | `main-health-sweep.yml` (`main-health-sweep.mjs`; saatlik, `cron: '47 * * * *'`, 6 saatte bir, `cron: '17 */6 * * *'`, ve her CI çalışması bittiğinde, #492). Zamanlanmış çalışma 11.11–11.12.2026'da planın %46'sı kadar gerçekleşti, en uzun ara 28,8 sa (#492; `schedule-frequency.mjs`) |
| B4 | Hata kaydı etiketleri | `[HATA]` kaydında `tur:hata`, `surec:TEC.13` veya öncelik etiketinin eksik olması; şablonsuz açılan kayıtta "Aynı sınıf başka nerede?" bölümünün olmaması (#491); `[HATA]` ve `[DÜZELTİCİ]` kaydında "Risk defteri" bölümünün olmaması (#489) | Eksik etiket eklenir; bölüm yoksa açılışta hatırlatma notu yazılır; öncelik "Şiddet" alanından türetilir, alan yoksa issue'ya not yazılır (`issue-labels.cjs`, #393) | `issue-label-check.yml` (issue açılış ve düzenlemesinde) |
| B5 | Kapanmış issue'ya dayanan açık nokta | YAKLAŞIM "Açık noktalar" tablolarında dayandığı issue'ların hepsi kapanmış açık satır (#408) | Tek `[GÖREV]` issue'su; bulgu değişirse aynı issue güncellenir, aynı bulgu ikinci kez yazılmaz | `main-health-sweep.yml` (6 saatte bir; `open-points-check.mjs --sweep`) |
| B6 | Issue etiketleri ve milestone | Bir günden eski açık issue'da `tur:`, `surec:` etiketi veya milestone eksik (CONTRIBUTING §10; #465) | Issue'ya bir kez not yazılır (`issue-labels.cjs`) | `main-health-sweep.yml` (6 saatte bir; `issue-metadata-sweep.mjs`) |
| B7 | Zamanlanmış CI | Kodla ilgisiz yeni güvenlik duyurusu (NuGet, npm, konteyner taban imajı) ve dış kaynak değişikliği; A kapılarının aynısı `main`'de yeniden çalışır, ayrı kopya tutulmaz (R-29; #500) | Düşerse B2 `[HATA] main kırmızı: CI` açar; kayıtta tetikleyenin zamanlanmış çalışma olduğu yazılır | `ci.yml` (her gün 06:23 TSİ, `cron: '23 3 * * *'`) |
| B8 | Plan hedef tarihi | Plan §5.2'de tamamlanmamış ve kalın hedef tarihi geçmiş satır (T1 modül sonu denetimi A-02, #489) | Tek `[GÖREV]` issue'su; neden, etki, risk ve karar istenir; bulgu değişirse aynı issue güncellenir, aynı bulgu ikinci kez yazılmaz | `main-health-sweep.yml` (6 saatte bir; `plan-target-check.mjs --sweep`) |

**C. İnsan kapısı.**

| # | Kapı | Kural |
|---|---|---|
| C1 | Kod gözden geçirme | En az bir onay. Tek kişilik düzende inceleyen, birleştirmeden önce PR'a onay yorumu yazar; B1 bunu `main`'de denetler (`KR-096`) |

**Kapı olmayan araç:** `ci-evidence-summary.mjs`, kabul adayı ve modül kapanışında CI çalışmasının kalıcı kanıt özetini üretir (TEC.9 YAKLAŞIM §6); `ci.yml` yapıtları onun için yükler.

Kapılar **uyarı değil, engeldir.** Geçici olarak devre dışı bırakılması gerekirse
gerekçesi PR'da yazılır ve `duzeltici-faaliyet` etiketli bir issue açılır (MAN.8). Yeni
bir kapı eklendiğinde veya kaldırıldığında bu liste aynı PR'da güncellenir. **15.11.2026'dan beri CI denetler** (A21 madde 6, #413): listede adı geçmeyen iş akışı, betik veya npm eşiği PR'ı düşürür. Kural yalnızca metindeyken 15.10–15.11.2026 arasında dokuz kapı listeye yazılmadan eklenmişti.

### 7. Ortamlar

| Ortam | Amaç | Veri |
|---|---|---|
| **Geliştirme** | Günlük geliştirme | ~~Sentetik~~ Gerçek (→ ADR-0018) |
| **UAT** | İK ile kabul testi (`KR-024`) | ~~Gerçek veriden maskelenmiş kopya~~ Gerçek, maskelenmez (→ ADR-0018) |
| **Üretim** | Canlı kullanım | Gerçek |

> **Yerini aldı (14.10.2026, ADR-0018, `KR-108`):** Yerel geliştirme ortamı ve UAT gerçek
> personel verisiyle çalışır; CI ve otomatik testler sentetik veriyle çalışmaya devam eder.
> Gerekçe, korumalar ve kabul edilen risk (R-25) ADR-0018'dedir.

UAT ayrı bir Docker Compose yığını ve ayrı veritabanıdır. Yalnızca **etiketlenmiş
sürümler** UAT'ye gider; kabul formu o sürüm numarasına yazılır (TEC.11).

### 8. Kabul testi (UAT) ile doğrulamanın ayrımı

| | Doğrulama (TEC.9) | Geçerleme (TEC.11) |
|---|---|---|
| Sorusu | "Ürünü doğru mu yaptık?" | "Doğru ürünü mü yaptık?" |
| Kim yapar | Geliştirme / CI | **İK birimi** |
| Nerede | Geliştirme ortamı, CI | UAT ortamı |
| Kanıt | Test ve kapsam raporları | İmzalı kabul formu |

İkisi ayrı süreçtir ve ayrı kanıt üretir; biri diğerinin yerine geçmez.

## Gerekçe

- Katman bazlı farklı eşikler, çabayı en çok hata çıkan yere (iş kuralları) yönlendirir.
- İzin hakediş hesabı, mevzuata bağlı ve sınır durumları çok olan bir alandır; %90 eşiği
  buraya bilinçli olarak konmuştur.
- Yetki sızıntısı ve maskeleme testlerinin zorunlu kılınması, KVKK risklerini (`R-03`)
  yapısal olarak kontrol altına alır.
- Testcontainers, "testte geçti üretimde patladı" sınıfı hataları ortadan kaldırır.
- Kalite kapılarının engelleyici olması, 33061 PA 2.1 (c) — *"performans izlenir,
  ölçülür ve gerektiğinde düzeltilir"* — maddesinin somut kanıtıdır.

## Değerlendirilen alternatifler

| Alternatif | Neden seçilmedi |
|---|---|
| %100 kapsam hedefi | Anlamsız testler üretir veya terk edilir |
| Kapsam eşiği koymamak | Ölçülemeyen kalite; 33061 açısından kanıt yok |
| EF Core In-Memory | Gerçek davranışı taklit etmiyor, yanlış güven veriyor |
| Yalnızca uçtan uca test | Yavaş, kırılgan, hata yerini göstermez |
| Kalite kapılarını uyarı seviyesinde tutmak | Zamanla göz ardı edilir |

## Sonuçlar

**Olumlu:** Ölçülebilir kalite; regresyona karşı koruma; denetimde gösterilebilir kanıt.

**Olumsuz / kabul edilen ödünler:**
- Testcontainers, CI koşum süresini uzatır (her koşumda konteyner ayağa kalkar).
  Kabul edilebilir bir maliyettir; gerekirse test veritabanı yeniden kullanılarak
  optimize edilir.
- Kalite kapıları bazen acil bir düzeltmeyi yavaşlatır. Bu bilinçli bir ödündür.

**Yükümlülükler:**
- Test stratejisi `docs/33061/TEC.9-dogrulama/YAKLASIM.md` içinde de özetlenecektir.
- Kapsam raporları her sürümde `TEC.9/raporlar/` altında saklanacaktır.

## Geri dönüş maliyeti

**Düşük.** Eşikler ve kapılar yapılandırmadır; ayarlanabilir. Test altyapısından
dönmek ise kalite kaybı demektir.

---

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-09-06 | 0.1 | İlk oluşturma | Bilgi İşlem |
| 2026-09-09 | 0.2 | İddia kütüphanesi FluentAssertions yerine Shouldly (`KR-057`) | Bilgi İşlem |
| 2026-10-04 | 0.3 | §6 kod gözden geçirme kapısının tek kişilik düzende kanıtı (`KR-096`, #128) | Bilgi İşlem |
| 2026-10-14 | 0.4 | §7: ortamların Veri sütunu ADR-0018'e taşındı (`KR-108`, `KR-099`, #212) | Bilgi İşlem |
| 2026-10-15 | 0.5 | §6: kalite kapısı tanımı ve iş akışlarındaki gerçek kapıların tek listesi; sunucu tarafı zorlamanın olmadığı yazıldı (`KR-111`, `KR-099`, BULGU-10, #217) | Bilgi İşlem |
| 2026-10-15 | 0.6 | §6: A30 gereksinim belgesinde değişiklik geçmişi satırı (#235) | Bilgi İşlem |
| 2026-11-14 | 0.7 | Başlık: değişiklik geçmişinde anılan `KR-057`, `KR-096`, `KR-108` "Karar defteri karşılığı" satırına eklendi (T1 geliştirme sonu denetimi TEC.5-9, #389) | Bilgi İşlem |
| 2026-11-15 | 0.8 | §6: 15.10'dan sonra eklenen veya değişen kapılar listeye yazıldı (A3, A4, A5 eşiği `moderate`, A7, A19, A21, A26, A28, B1, B3; yeni A31–A33, B4); liste artık CI'da denetleniyor (A21 madde 6) (`KR-111`; düzeltici faaliyet #413) | Bilgi İşlem |
| 2026-11-16 | 0.9 | §6 A31: betiklerde sağlık ucu tek denemede istenmez (UAT kurulumu `502` ile durdu; #430) | Bilgi İşlem |
| 2026-11-18 | 0.10 | §6 A5: kapı `npm-audit-gate.mjs`'e taşındı; süreli istisna (`KR-149`, #434) | Bilgi İşlem |
| 2026-11-18 | 0.11 | §6 A23: bağlı issue'nun milestone'u da denetlenir; otomatik açılan dört hata kaydı milestone'suz kapanmıştı (#438) | Bilgi İşlem |
| 2026-11-18 | 0.12 | §6 A31: kapsayıcı sağlık okuması da bekleme kuralında (`v0.3.0-rc.1` kurulumu A6'da "health: starting" ile durdu; #441) | Bilgi İşlem |
| 2026-11-18 | 0.13 | §6 A31: komut ikamesinde koşul zinciri yasak (`rollback-uat.sh` canlı geri dönüş provasında kayıt adımında mesajsız durdu; #444) | Bilgi İşlem |
| 2026-11-19 | 0.14 | §6 A21: (7) compose restart kuralı listeye yazıldı (#423'te eksik kalmıştı); (8) sunucu yolları kuruluma bağlı (yük betikleri sunucuya aktarılmıyordu; #446) | Bilgi İşlem |
| 2026-11-19 | 0.15 | §6 A31: kurulum betiğinde disk koruması (UAT diski 6 günde %50'den %72'ye çıktı; derleme önbelleği ve eski imajlar silinmiyordu; #450) | Bilgi İşlem |
| 2026-11-19 | 0.16 | §6 A31: "Dağıtan" tek kaynaktan (sunucu ve depo kaydı 12 satırın 5'inde farklıydı; #451) | Bilgi İşlem |
| 2026-11-19 | 0.17 | §6: A34 paket arşivinde yeniden deneme (Ubuntu arşivine birkaç dakika bağlanılamadı, `main` iki işte düştü; #455) | Bilgi İşlem |
| 2026-11-20 | 0.18 | §6: A35 "Açık noktalar" biçimi ve B5 kapanmış issue'ya dayanan açık nokta taraması (T1 geliştirme sonu denetiminde dört açık satırdan ikisi kapanmış issue'ya dayanıyordu; #408) | Bilgi İşlem |
| 2026-11-20 | 0.19 | §6: A36 amaçlanmayan kapatma ifadesi (bir dal commit'indeki kod örneği squash ile `main`'e girdi ve gereksinim #42'yi kapattı; #460) | Bilgi İşlem |
| 2026-11-21 | 0.20 | §6: A21 (9) kural denetim envanteri CONTRIBUTING'i kapsar (#72) | Bilgi İşlem |
| 2026-11-21 | 0.21 | §6: A37 gereksinim kapatma ve kırmızı `main`; B1 kalite kapıları geçmeden birleştirme, kırmızı `main`'e özellik ve zorla gönderim (kural envanteri K-04, K-28, K-33, K-48; #463) | Bilgi İşlem |
| 2026-11-21 | 0.22 | §6 A3: günlük şablonunda ham kişisel veri yer tutucusu (kural envanteri K-15; #464) | Bilgi İşlem |
| 2026-11-22 | 0.23 | §6: A3 C# ASCII tanımlayıcı; A10 TS/JS ASCII tanımlayıcı ve kod dosyası adı; A19, A21 (10) yaşayan belge, (11) veri dosyası; A22 commit özeti; B6 issue etiketleri ve milestone (kural envanteri K-12, K-23, K-40, K-44, K-47; #465) | Bilgi İşlem |
| 2026-12-01 | 0.24 | §6: A21 (12) sertifika komutunda dağıtım kancası (UAT yenilemesinde sertifika nginx'e kopyalanmadı; #386) | Bilgi İşlem |
| 2026-12-09 | 0.25 | §6: A21 (13) belgenin ilk satırı başlık (SYG-PERS 22 gün bozuk kaldı); A20 kabul edilen modülün SYG baseline'ı (kabulde yazılmamıştı, T3'te de) — T1 modül sonu denetimi, #485 | Bilgi İşlem |
| 2026-12-10 | 0.26 | §6: B7 zamanlanmış CI (Microsoft.Bcl.Cryptography duyurusu kodla ilgisiz bir birleştirmeden sonra `main`'i düşürdü; #500); A21 (6) zamanlamalar iki yönlü | Bilgi İşlem |
| 2026-12-10 | 0.27 | §6: A21 (8) runbook "Yer" tablolarındaki sunucu yolları kayıtlı (T1 modül sonu denetimi A-05); A31 doğrulama betiği de "Dağıtan" kuralında; A6 `docker/verify-uat.sh`'de (#490) | Bilgi İşlem |
| 2026-12-10 | 0.28 | §6: A21 (15) entegrasyon raporu kabul edilen sürümde (T1 modül sonu denetimi C-01, #488) | Bilgi İşlem |
| 2026-12-10 | 0.29 | §6: A21 (14) durum raporu iletimi; A21 (9) yönetim kuralları (#487) | Bilgi İşlem |
| 2026-12-11 | 0.30 | §6: A38 hata kaydında sınıf taraması; B4 şablonsuz kayda not (T1 modül sonu denetimi B-13, C-03; #491) | Bilgi İşlem |
| 2026-12-11 | 0.31 | §6: A21 (16) karar ve geçmiş tutarlılığı (T1 modül sonu denetimi B-08, B-10, B-11, B-12, #495) | Bilgi İşlem |
| 2026-12-11 | 0.32 | §6: A21 (17) kabul kanıtı (T1 modül sonu denetimi B-04, B-14, C-02, C-08, #486) | Bilgi İşlem |
| 2026-12-11 | 0.33 | §6: A39 hata ve düzeltici kayıtta risk bağlantısı; A40 ve B8 plan hedef tarihleri; B4 risk bölümü notu (T1 modül sonu denetimi A-02, A-03, #489) | Bilgi İşlem |
| 2026-12-11 | 0.34 | §6: B2 eski commit iptali kayıt yerine not; B3 ek tetikleyiciler (saatlik ve her CI bitişi); A19 iki öz sınama (T1 modül sonu denetimi C-06, #492) | Bilgi İşlem |
| 2026-12-11 | 0.35 | §6: A41 kurulum ve geri dönüş betikleri yerel kipte; A42 betik çalıştırma izni (T1 modül sonu denetimi C-05, #493) | Bilgi İşlem |
| 2026-12-12 | 0.36 | §6: B1 inceleme notu alan uyumsuzluğu uyarısı (T1 modül sonu denetimi B-01, B-02, #494) | Bilgi İşlem |
| 2026-12-12 | 0.37 | §6: A43 imaj çekmede ve dış indirmede yeniden deneme (Docker Hub kesintisi, #513) | Bilgi İşlem |
| 2026-12-12 | 0.38 | §6: A21 (17), (18) durum raporu ölçütleri ve üretim geçişi listesi; A44 ölçüm ve hedef süre betikleri; B3 hedef çözüm süresi taraması (T1 modül sonu denetimi B-03, C-09, C-10, #496) | Bilgi İşlem |
| 2026-12-12 | 0.39 | §6: A21 (20) karar RACI onaylayanında; 0.38'in (17) ve (18) maddeleri (18) ve (19) olarak yeniden numaralandı, (16)'nın ortasından sona alındı; madde numaraları CI'da (T1 modül sonu denetimi A-01, A-13; #487) | Bilgi İşlem |
| 2026-12-12 | 0.40 | §6: A41 izin listesi ayrışma senaryosu (#477) | Bilgi İşlem |
