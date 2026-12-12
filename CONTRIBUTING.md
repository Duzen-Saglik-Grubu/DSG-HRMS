# Katkı Rehberi

**Son güncelleme:** 2026-12-12
**İlgili süreçler:** TEC.7 (Gerçekleştirme), TEC.9 (Doğrulama), MAN.5 (Konfigürasyon Yönetimi), MAN.8 (Kalite Güvence)

Bu belge, depoda çalışma kurallarını tanımlar. Kurallar aynı zamanda
**TS ISO/IEC TS 33061 Seviye 2 kanıtıdır**: PA 2.2 (c) ve (d) maddeleri, bilginin
kontrol edilmesini ve onaylanmasını ister. Buradaki akış tam olarak bunu sağlar.

---

## 0. İlk kurulum — git kancaları

Depoyu klonladıktan sonra **bir kez** çalıştırın:

```bash
git config core.hooksPath .githooks
```

Bu, iki kancayı etkinleştirir:

| Kanca | İşlevi |
|---|---|
| `pre-push` | `main` dalına doğrudan gönderimi engeller |
| `commit-msg` | Commit mesajının Conventional Commits biçimine uymasını denetler |

> **Neden gerekli?** GitHub Free planında **özel** depolarda sunucu tarafı dal
> koruma kullanılamamaktadır (`R-16`). Bu kancalar telafi edici kontroldür.
> Kancayı kurmadan çalışırsanız `main`'e yanlışlıkla gönderim yapabilirsiniz;
> bu durum CI tarafından tespit edilir ve otomatik olarak bir düzeltici faaliyet
> issue'su açılır. Ayrıntı:
> [`dal-koruma-telafi-kontrolleri.md`](docs/33061/MAN.5-konfigurasyon-yonetimi/dal-koruma-telafi-kontrolleri.md)

---

## 1. Temel kural

> **`main` dalına doğrudan yazılmaz.** Kod, yapılandırma ve **dokümanlar dâhil**
> her değişiklik bir dal üzerinde yapılır ve Pull Request ile birleştirilir.

Gerekçe: Değişikliğin *neyi*, *neden* değiştirdiği ve *kim tarafından* onaylandığı
kaydedilmiş olur. Dokümanların da bu akıştan geçmesi bilinçli bir karardır — 33061
açısından bir doküman değişikliği de kontrol edilmesi gereken bir değişikliktir.

### 1.1 `main` kırmızıyken (#129)

`main` dalında CI, API sözleşme denetimi veya Dal Koruma Denetimi başarısız olursa ya da
tamamlanamazsa (iptal, zaman aşımı) `main-failure-check.yml` otomatik olarak
`[HATA] main kırmızı: …` issue'su açar. Aynı iş akışı için açık bir kayıt varsa yeni
başarısızlık o kayda eklenir. Tamamlanamayan çalışma da `main`'in doğrulanmadığı anlamına gelir.

Eski bir commit'in iptali veya başlayamaması (`startup_failure`) `main`'i doğrulanmamış bırakmaz,
yeter ki aynı iş akışı `main`'in başında doğrulanmış olsun ya da hâlâ sürsün. Bu durumda kayıt
yerine çalışmanın özetine not yazılır (#492). `main`'in başına ait her sonuç ve eski commit'in
başarısız (`failure`) veya zaman aşımıyla biten sonucu yine kayda geçer.

Kayıt tutan işin kendisi de çalışmayabilir (05.10.2026, #208). Bu yüzden `main-health-sweep.yml`
son `main` commit'inin doğrulandığını ve kayıt kontrolünün çalıştığını sınar;
sorun bulursa `[HATA] main doğrulanmadı: …` veya `[HATA] Denetim çalışmadı: …` issue'su açar.
`main` taraması saatlik zamanlanmıştır ve ayrıca her CI çalışması bittiğinde çalışır; issue
taramaları 6 saatte birdir. GitHub zamanlanmış çalışmaları yoğunlukta atlıyor: 11.11–11.12.2026'da
6 saatlik plan %46 gerçekleşti, en uzun ara 28,8 saat oldu (#492, `schedule-frequency.mjs`).

- `main` kırmızıyken yeni özellik **birleştirilmez**. PR denetimi, açık kırmızı kayıt varken `feat` PR'ını düşürür; kırmızıyken birleştirilen özellik Dal Koruma Denetiminde kayda geçer (#463).
- Düzeltme ayrı bir PR ile yapılır ve issue'yu kapatır; ilgisiz bir özellik PR'ının içine konmaz.
- Neden, etki ve tekrarı önleyen önlem issue'ya yazılır.
- `main` çalışması elle **iptal edilmez**. İptal, `main`'i doğrulanmamış bırakır ve kayıt açar;
  9.12.2026'da bir yazılım ajanının yaptığı iptal iki yanlış kayıt açtı (#483, #484, #492).
- Takılan veya başlayamayan `main` çalışmasında: (1) iptal etmeden çalışmanın bağlantısı ilgili
  `[HATA]` kaydına yazılır; (2) GitHub durum sayfası kontrol edilir; (3) çalışma bitmişse
  (başarısız, `startup_failure`) yalnızca o çalışma yeniden çalıştırılır (`gh run rerun <id>`);
  (4) 2 saat içinde başlamayan çalışma kendiliğinden düşer, sağlık taraması bunu yakalar.
  Sonraki commit'in doğrulanması yeterliyse eski çalışma kendi hâline bırakılır.

Gerekçe: 30.09.2026'da `main` bir güvenlik açığı nedeniyle yaklaşık 21 saat kırmızı kaldı ve
bu hiçbir yerde kayda geçmedi; düzeltme bir özellik PR'ının içinde geldi.

---

## 2. İş akışı

```
1. Issue açılır (veya mevcut issue seçilir)
2. Issue'dan dal oluşturulur
3. Geliştirme yapılır, commit'lenir
4. Pull Request açılır (issue'ya bağlanır)
5. CI kalite kapıları çalışır
6. Kod incelemesi yapılır
7. Squash merge ile main'e alınır
8. Dal otomatik silinir (depo ayarı)
9. Issue otomatik kapanır
```

**Her değişiklik bir issue'ya bağlıdır.** Issue'suz PR açılmaz; izlenebilirlik zinciri
(gereksinim → issue → PR → test → kabul) bu bağ üzerinden kurulur.

---

## 3. Dal adlandırma

```
<tür>/<issue-no>-<kısa-açıklama>
```

| Tür | Kullanım | Örnek |
|---|---|---|
| `ozellik` | Yeni yetenek | `ozellik/42-uyelik-dogrulama-kodu` |
| `hata` | Hata düzeltmesi | `hata/57-izin-gun-hesabi` |
| `dokuman` | Yalnızca doküman | `dokuman/12-adr-0016-eklendi` |
| `bakim` | Bağımlılık, altyapı, teknik borç | `bakim/63-paket-guncellemeleri` |
| `duzeltici` | MAN.8 düzeltici faaliyet | `duzeltici/71-kapsam-esigi-dususu` |

Türkçe karakter ve boşluk kullanılmaz. **Kural CI'da denetlenir** (PR izlenebilirlik denetimi): dal adı bu biçime uymuyorsa veya adındaki issue numarası PR'da bağlı issue'lar arasında yoksa PR birleştirilemez (düzeltici faaliyet #67).

### 3.1 Dallanma stratejisi

**Trunk-based (GitHub Flow).** Tek uzun ömürlü dal vardır: `main`.

- Dallar **kısa ömürlüdür** — hedef: 1–3 gün, en fazla bir hafta.
- Uzun süren dallar birleştirme çatışması ve gözden geçirilemez PR üretir.
- Büyük bir modül tek PR'da gelmez; anlamlı parçalara bölünür.
- `develop` veya `release` dalı **kullanılmaz** — tek geliştirme kanalı için gereksiz
  karmaşıklık üretir.

---

## 3.2 Kodlama dili (`KR-058`)

| Ne | Dil |
|---|---|
| Sınıf, arayüz, metot, özellik, değişken adları | **İngilizce** |
| Ad alanı (namespace) ve klasör adları | **İngilizce** |
| Veritabanı tablo ve kolon adları | **İngilizce** (`snake_case`) |
| Yapılandırma anahtarları | **İngilizce** (`Database:Hrms`) |
| Test metodu adları | **İngilizce** |
| Kabuk betiği değişkenleri ve fonksiyonları, ortam değişkeni adları | **İngilizce** (`DOMAIN`, `TLS_ENABLED`) |
| İş akışı (`.github/workflows`) iş kimlikleri, matris anahtarları, satır içi betik tanımlayıcıları | **İngilizce** |
| Çeviri (i18n) anahtarları | **İngilizce** (`error.notFound`) — değerleri Türkçe |
| Dockerfile aşama adları, konteyner içi yollar, compose anahtarları, HTTP uç noktası yolları | **İngilizce** (`AS build`, `/app`, `/nginx-health`) |
| Issue şablonu alan kimlikleri (`id:`) | **İngilizce** — ekranda görünen etiketler Türkçe |
| **Kod içi yorumlar** | **Türkçe** |
| **XML belgeleri** (`<summary>`, `<remarks>`) | **Türkçe** |
| Hata mesajları (kullanıcıya görünen) | **Türkçe** |
| Dokümanlar | **Türkçe** (teknik terimler hariç) |

**Gerekçe:** .NET ekosisteminin tamamı İngilizcedir — çerçeve tipleri, ezilen metot
imzaları, paket API'leri. Karışık dil, ezme (override) kurallarında doğrudan çelişki
üretir: `CA1725`, ezilen metotlarda parametre adlarının taban imzayla aynı olmasını
zorunlu kılar. Ayrıca ADR'lerde tanımlanan arayüzler (`ICurrentUser`, `IFileStorage`,
`ILogoPersonnelSource`) ve ADR-0004'teki kolon adları (`created_at`, `deleted_by`)
zaten İngilizcedir.

**Yorumların Türkçe olması bilinçlidir.** Yorum, kodun *neden* öyle yazıldığını
anlatır; bu açıklamanın ekibin ana dilinde olması anlaşılırlığı artırır.

**Kural yalnızca C# ve TypeScript için değildir.** CI betikleri, iş akışlarının
içindeki betikler, kabuk betikleri ve Dockerfile'lar da koddur. Bu dosyaların
"altyapı yapılandırması" gibi okunup kuralın dışında kalması; betiklerde, iş
akışlarında, ön yüzde ve çeviri anahtarlarında farklı tarihlerde tekrarlanan bir
uygunsuzluk üretti (düzeltici faaliyet #66).

**Kod dosyalarının adları da İngilizcedir** (betikler, iş akışları, issue şablonları,
Dockerfile'ın kopyaladığı dosyalar, örnek ortam dosyaları: `deploy-uat.sh`,
`.env.example`). Bu kural başta bir istisnaydı; kod dosyasının içindeki her ad
İngilizceyken adının Türkçe olması tutarsız görüldüğü için kaldırıldı (#81, 26.09.2026).

**Kapsam dışı olanlar:**
- **Belge dosyaları ve klasörleri** (`docs/` altı, `CONTRIBUTING.md` gibi). Belgeler Türkçedir.
- **Kullanıcıya görünen değerler:** çeviri değerleri, hata iletileri, betik çıktıları.
- **Uygulanmış migration adları** (`20260910145923_DenetimIzi`, `20260910183314_ErisimKaydi`).
  Migration kimliği veritabanındaki `__ef_migrations_history` tablosunda saklanır; ad
  değişirse EF migration'ı uygulanmamış sanıp yeniden çalıştırmaya kalkar ve dağıtım
  bozulur. **Yeni** migration'lar İngilizce adlandırılır (`PersonnelAndOrganization`).
  Karar: 26.09.2026, PR #75 incelemesi.

```csharp
/// <summary>
/// Denetim alanlarini otomatik doldurur (ADR-0004 §4).
/// </summary>
public sealed class AuditFieldsInterceptor : SaveChangesInterceptor
{
    // Olusturma bilgisi degistirilemez: denetim izinin guvenilirligi
    // bunun degismezligine dayanir.
    entry.Property(nameof(IAuditable.CreatedAt)).IsModified = false;
}
```

---

## 3.3 Günlük (log) kaydı ve kişisel veri

Kişisel verinin günlüğe düz metin olarak düşmesi **geri alınamaz** bir KVKK
ihlalidir: dosya diske yazıldıktan sonra yedeklere, kapsayıcı günlüklerine ve
izleme sistemine yayılır.

**Kural:** Kişisel veri günlüğe **daima nesne olarak** verilir.

```csharp
// DOĞRU — maskeleme ilkesi devreye girer
logger.LogInformation("Personel bulundu {@Person}", person);

// YANLIŞ — ham metin maskelenemez, düz metin diske düşer
logger.LogInformation("TCKN: {NationalId}", person.NationalId);

// Zorunlu hâllerde açıkça maskelenir
logger.LogInformation("TCKN: {NationalId}", Mask.NationalId(nationalId));
```

**Neden bu kural var:** `MaskingDestructuringPolicy` yalnızca nesne ayrıştırma
(`{@Nesne}`) yolunu kapsar. Doğrudan yazılan bir metin, Serilog için sıradan bir
değerdir ve otomatik olarak korunamaz. Bu, altyapının bilinen ve kabul edilen
sınırıdır. Mimari testi (`LogTemplatePersonalDataTests`, #464) hassas adlı yer tutucuyu
yakalar: adı maskeleme listesinde olan (`{Email}`, `{UserEmail}`) veya `[PersonalData]`,
`[Secret]` ile işaretli bir alanla aynı olan (`{Recipient}`) yer tutucuya verilen değer
`Mask.*` ile maskelenmiş olmalıdır; nesne biçimi (`{@Person}`) yalnızca metin ve sayı
olmayan tiplerde kabul edilir. `{Value}` gibi genel bir ada verilen kişisel veri yakalanmaz;
o kısım kod incelemesinde denetlenir (§7).

| Veri | Davranış | Örnek çıktı |
|---|---|---|
| T.C. Kimlik No | Kısmen maskelenir | `123*****901` |
| Telefon | Kısmen maskelenir | `532*****67` |
| E-posta | Yerel bölüm maskelenir, alan adı kalır | `ah***@duzen.com.tr` |
| IBAN | Kısmen maskelenir | `TR***1326` |
| Parola, doğrulama kodu, jeton | **Hiç yazılmaz** | `***` |
| SMS / e-posta gövdesi | **Hiç yazılmaz** | `***` |

Yeni bir DTO veya varlık yazarken hassas alanlar `[PersonalData(...)]` veya
`[Secret]` ile işaretlenir. İşaretleme unutulursa ad benzerliği ikinci savunma
hattı olarak devreye girer (`MaskRules`) — ancak buna **güvenilmez**, öznitelik
asıl kuraldır.

Ayrıntı: ADR-0009 §4.

---

## 3.4 Erişim kaydı — ne zaman çağrılır?

Değişiklik kaydı otomatiktir; **erişim kaydı değildir.** Bir sorgunun kişisel veri
döndürüp döndürmediğini yalnızca kullanım senaryosu bilir, bu yüzden çağrı açıkça
yapılır (`IAccessLogger`).

**Kişisel veri dışarı çıkıyorsa kaydedilir:**

| Durum | Çağrı |
|---|---|
| Tek kişinin özlük kartı açıldı | `AccessRecord.View("Person", id)` |
| Sağlık raporu, engellilik bilgisi görüntülendi | `AccessRecord.SpecialCategoryView(...)` |
| Personel listesi getirildi | `AccessRecord.List("Person", count, filters)` |
| Excel / PDF indirildi | `AccessRecord.Export("Person", count, filters)` |
| Toplu rapor üretildi | `AccessRecord.Report(reportName, count, filters)` |
| Özlük dosyası eki indirildi | `AccessRecord.FileDownload(...)` |

**Kaydedilmez:** referans veri (il, ilçe, unvan listesi), kendi profilini görüntüleme,
kişisel veri içermeyen sayaç ve grafikler. Her şeyi kaydetmek, kaydın kendisini
kullanılamaz hâle getirir.

**Dışa aktarmada kayıt sayısı zorunludur.** Bir sızıntı incelemesinin ilk sorusu
"kaç kişinin verisi dışarı çıktı" sorusudur.

**Filtre değerleri maskelenir**, ancak bu otomatik maskelemeye güvenilerek serbest
metin gönderilmez: filtreler `ad → değer` sözlüğü olarak verilir, karar **ada** göre
alınır (`MaskRules`).

**Fail-closed:** Kayıt yazılamazsa çağrı hata fırlatır ve **veri sunulmaz** (`KR-061`).

Ayrıntı: ADR-0009 §3.

---

## 3.5 Hata fırlatma — hangi istisna, hangi durum kodu?

Hata yanıtı **tek yerden** üretilir (`ProblemDetailsExceptionHandler`). Servis kodu
yalnızca doğru istisnayı fırlatır; HTTP ayrıntısıyla ilgilenmez.

| İstisna | Kod | Ne zaman |
|---|---|---|
| `ValidationException` (FluentValidation) | `400` | Veri **biçimsel** olarak geçersiz |
| `ForbiddenException` | `403` | Kullanıcı bu eylemi **hiçbir** kayıtta yapamaz (rol) |
| `NotFoundException` | `404` | Kayıt yok **veya kapsam dışı** |
| `ConflictException` | `409` | Kaydın o anki durumu isteği reddediyor |
| `BusinessRuleException` | `422` | Biçim doğru, **iş kuralı** ihlal edilmiş |

**`403` / `404` ayrımı kritiktir.** Kapsam dışı bir kayıt için `403` dönmek, kaydın
**var olduğunu** sızdırır — kullanıcı kimlik deneyerek hangi kayıtların mevcut
olduğunu çıkarabilir. Bu yüzden kapsam dışı erişim `NotFoundException` fırlatır ve
mesajda kayıt kimliği **yer almaz** (ADR-0007 §4).

**`400` / `422` ayrımı** frontend için anlamlıdır: ilkinde kullanıcı alanı düzeltir,
ikincisinde kendisine açıklama gösterilir.

**Kullanıcıya gösterilecek mesaj yalnızca bu istisnalarda taşınır.** Diğer tüm
istisnalar "beklenmeyen" sayılır: kullanıcı genel bir mesaj ve `traceId` görür,
ayrıntının tamamı sunucu günlüğüne yazılır (`KR-062`).

```csharp
// DOĞRU
if (balance < requestedDays)
{
    throw new BusinessRuleException("Yıllık izin bakiyeniz yetersiz.");
}

// YANLIŞ — teknik ayrıntı kullanıcıya gider
throw new InvalidOperationException($"leave_balance={balance} < {requestedDays}");
```

Ayrıntı: ADR-0010 §5–§7.

---

## 4. Commit mesajları

**Conventional Commits** biçimi kullanılır:

```
<tür>(<kapsam>): <özet> (#<issue-no>)

[gövde — neden değişti]
```

| Tür | Anlamı |
|---|---|
| `feat` | Yeni yetenek |
| `fix` | Hata düzeltmesi |
| `docs` | Doküman |
| `test` | Test ekleme/düzeltme |
| `refactor` | Davranışı değiştirmeyen iyileştirme |
| `perf` | Performans |
| `build` | Derleme, paket, Docker |
| `ci` | CI/CD yapılandırması |
| `chore` | Diğer bakım işleri |

**Kapsam**, modül kısaltmasıdır: `kimlik`, `izin`, `organizasyon`, `personel` …

**Örnek:**
```
feat(kimlik): uyelik dogrulama kodu gonderimi (#42)

Dogrulama kodu 6 hane, 5 dakika gecerli ve hash'lenmis saklaniyor.
Kod hicbir log kaydina yazilmiyor (ADR-0009 §4).
```

**Kurallar:**
- Özet satırı **en fazla 72 karakter**, küçük harfle başlar, sonunda nokta yok. Kısaltma ve tanımlayıcı (`TLS`, `ADR-0011`, `HRMS_DEPLOYER`) ve özel ad serbesttir. `commit-msg` kancası ve PR başlığı denetimi (A22) uygular (#465).
- Issue numarası özetin sonunda parantezde yazılır: `(#42)`. Gövdede ayrı bir `Refs:` dipnotu gerekmez; gövdede kapatma ifadesi yazılmaz (§5.2).
- Gövdede **ne** değil **neden** anlatılır; *ne* zaten koddadır.
- Kırıcı değişiklikte `!` kullanılır: `feat(api)!: ...`

---

## 5. Pull Request kuralları

| Kural | Değer |
|---|---|
| **Başlık** | **Conventional Commits** — issue biçimi (`[GÖREV] …`) **kullanılmaz**. Bkz. §5.1 |
| Şablon | `.github/PULL_REQUEST_TEMPLATE.md` doldurulur |
| Issue bağlantısı | **Zorunlu** — `Closes #42` (görev/hata) veya `Refs #42` (gereksinim) |
| Milestone | **Zorunlu** — PR ve issue aynı aşamaya (A0/A1/A2/A3/AS) bağlanır. `Closes` ile kapatılan issue PR'la aynı milestone'da olur; `Refs` ile bağlanan issue'nun milestone'u bulunur. İş akışlarının otomatik açtığı kayıtlar dahil: milestone'u, düzeltme PR'ı açılırken işi yapan atar. CI denetler (#438) |
| Değişiklik talebi | Onaylı bir gereksinimi değiştiren PR, `tur:degisiklik-talebi` issue'sunda **tarihli paydaş onayı** (`Paydaş onayı: GG.AA.YYYY — <rol> — <kanal>`) kayda geçmeden birleştirilemez; CI denetler. Yordam: TEC.2 YAKLAŞIM §4.1 (#210) |
| Etiket | **Zorunlu** — PR'da en az bir `tur:` ve bir `surec:` etiketi; kapatılan issue'da `tur:` etiketi. CI denetler (#216) |
| Boyut | Hedef **< 400 satır** değişiklik; büyükse bölünür. Üretilen dosyalar (OpenAPI belgesi, üretilen tipler, migration tasarım dosyaları, `package-lock.json`) hariç **1.500 satırı aşan** PR, gövdede kendi satırında bir paragrafla (`**Boyut gerekçesi:** <neden bölünmedi>`, en az 20 karakter) neden bölünmediğini yazar; CI denetler (#216). Tamamlanma tanımındaki satır gerekçe sayılmaz: eski denetim bu satırla her zaman geçiyordu (#390) |
| CI | Tüm kalite kapıları geçmeli (tanım ve liste: ADR-0011 §6). Free planında birleştirme engellenemez; kapılar geçmeden birleştirilen PR Dal Koruma Denetiminde kayda geçer (#463) |
| İnceleme | En az **1 onay**. Tek kişilik düzende onay, **birleştirmeden önce** PR'a "İnceledim ve onaylıyorum." yorumu olarak yazılır; CI bunu `main`'de denetler (`KR-096`). Onay yorumunu yalnızca inceleyen yazar. Onay yorumuna neyin incelendiği ayrı bir satırla eklenir: `İncelenen: <değişen alanlar; hangisi satır satır, hangisi örneklemeyle>`. Satır PR'ın **değiştirdiği alanları** adlandırır: arka uç, ön yüz, testler, migration, üretilen tipler, belgeler, CI ve betikler. PR denetimi değişen alanları iş özetinde gösterir. Hazır metin kullanılmaz; T1'de 46 onayda aynı metin vardı (`KR-159`, #494). `main`'deki denetim uyumsuzluğu uyarı olarak yazar. Boyut gerekçesi gereken büyük PR'da satır hiç yoksa düzeltici faaliyet açar (`KR-140`, #390) |
| Birleştirme | **Squash merge** — `main` geçmişi okunabilir kalır. Depo ayarı yalnızca buna izin verir; squash commit'inin konu satırı PR başlığından, gövdesi dal commit'lerinin mesajlarından üretilir (21.11.2026, #72) |
| Dal | Birleştirme sonrası **silinir**; depo ayarı dalı otomatik siler (21.11.2026, #72) |

### 5.1 PR başlığı

PR başlığı, **commit mesajlarıyla aynı biçimi** kullanır (§4):

```
<tür>(<kapsam>): <özet>
```

| | |
|---|---|
| ✅ Doğru | `feat(uat): TLS (HTTPS) devreye alındı` |
| ✅ Doğru | `fix(frontend): izleme kimliği güvenli olmayan bağlamda da üretiliyor` |
| ❌ Yanlış | `[GÖREV] UAT ortamında TLS kurulumu` — bu **issue** biçimidir |

**Neden bu biçim zorunlu:** Birleştirme **squash merge** ile yapılır ve GitHub,
squash commit'inin konu satırını **PR başlığından** üretir (depo ayarı; 21.11.2026'ya kadar tek commit'li PR'larda commit'in konu satırı kullanılıyordu, #72). Uyumsuz bir PR başlığı,
Conventional Commits'e uymayan bir commit olarak `main` geçmişine girer. Yerel
`commit-msg` kancası bunu **yakalayamaz**; o yalnızca yerel commit'lere bakar.
Denetlenebilecek tek yer CI'dır.

Başlık biçimi **CI tarafından denetlenir**
([`pr-traceability-check.yml`](.github/workflows/pr-traceability-check.yml)).

> Bu kural #44 düzeltici faaliyetinin sonucudur. Kural yazılı olmadığı için 20 PR
> boyunca yalnızca alışkanlıkla korunmuş, 21.'sinde kırılmıştı.

### 5.2 `Closes` ve `Refs` ayrımı

| Anahtar kelime | Etkisi | Ne zaman |
|---|---|---|
| `Closes #42` | Issue **kapanır**, resmî bağlantı (*Linked pull requests*) oluşur | Görev ve hata issue'ları |
| `Refs #42` | Yalnızca metinsel bağ; issue **açık kalır** | Gereksinim issue'ları — modül kabul edilene kadar açık kalmalıdır. Gereksinim issue'sunu kapatan PR CI'da düşer (#463) |

> **Dikkat:** `Refs` kullanıldığında issue kapanmaz **ve** pano otomasyonu onu
> "Done"a taşımaz. Görev issue'sunda yanlışlıkla `Refs` yazılırsa issue "Review"da
> asılı kalır. Bu durum bir kez yaşandı (#17); artık CI denetimi ve bu tablo var.

Her iki alan da **CI tarafından denetlenir**
([`pr-traceability-check.yml`](.github/workflows/pr-traceability-check.yml)):
PR'ın veya bağlı issue'nun milestone'u ya da issue bağlantısı eksikse kontrol başarısız olur. Issue'ya
milestone atamak PR denetimini tetiklemez; atamadan sonra denetim yeniden çalıştırılır.

> **Kapatma ifadesi yalnızca "Bağlantılı issue" bölümünde yazılır** (#460). GitHub, `main`'e giren
> commit mesajındaki kapatma ifadesini (close, fix, resolve ailesi ve bir issue numarası) ters tırnak
> içinde olsa da uygular; squash birleştirme dal commit'lerinin mesajlarını `main`'e taşır. 18.11.2026'da
> bir dal commit'indeki kod örneği gereksinim #42'yi kapattı. Gövdenin diğer bölümlerinde ve commit
> mesajlarında issue numarası kapatma sözcüğü olmadan anılır ("#42 yeniden açıldı"). Commit mesajında
> kapatma ifadesi yalnızca bu PR'ın kapattığı issue için bulunabilir. CI ikisini de denetler. Commit
> mesajı yeni commit ile düzeltilemez; `main`'den yeni dal açılır, eski dal `git merge --squash` ile tek
> commit'e alınır ve yeni PR açılır.

### 5.3 Taslak (draft) PR

İş yarımken PR **taslak** olarak açılabilir. Bu, CI'ın erken çalışmasını ve geri
bildirimin erken alınmasını sağlar. Taslak PR birleştirilemez.

---

## 6. Tamamlanma Tanımı (Definition of Done)

Tamamlanma Tanımının **tek kaynağı PR şablonudur**: `.github/PULL_REQUEST_TEMPLATE.md`,
"Tamamlanma Tanımı" bölümü. Bir iş, şablondaki maddelerin **tamamı** sağlanmadan veya
uygulanmayanlar gerekçesiyle yazılmadan "bitti" sayılmaz. Liste burada tekrarlanmaz: iki
kopya ayrışmıştı; onay maddesi şablonda yoktu (02.10 denetimi MAN.8-4, `KR-111`, #217).

> Şablondaki liste, ADR-0011 §2 ve §6'nın operasyonel karşılığıdır ve MAN.8 kapsamında
> kalite kriteri sayılır.
>
> **Atlanamaz maddeler CI'da denetlenir (#216):** PR gövdesinde "Yetki sızıntısı testi" ve
> "Maskeleme testi" maddeleri ya işaretlidir (`- [x]`) ya da üstü çizilip aynı satırda
> gerekçesi yazılır (`- [ ] ~~Maskeleme testi~~ — kod değişikliği yok`). Uygulanmayan diğer
> maddeler de aynı biçimde yazılır; madde sessizce silinmez, gerekçe "Notlar" bölümüne
> değil maddenin satırına yazılır.
>
> **Gövdenin şablona uygunluğu CI'da denetlenir (#390):** şablonun bütün `##` başlıkları
> aynı sırada; "Ne değişti?", "Neden?" ve "Nasıl doğrulandı?" dolu; şablondaki **her** madde
> metni kısaltılmadan gövdede (ardından `:` veya ` — ` ile açıklama gelebilir; çok satırlı
> madde de tam yazılır); üstü çizili her maddenin gerekçesi var; 33061 izlenebilirlik tablosu
> dolu. T1'de 91 PR'ın 86'sı bu kurallardan en az birine uymuyordu (T1 geliştirme sonu
> denetimi M-05). Kurallar `.github/scripts/pr-rules.cjs`'tedir ve şablonun boş hâliyle de
> sınanır (`pr-discipline-test.mjs`).

---

## 7. Kod inceleme kontrol listesi

İnceleyen kişi şunlara bakar:

**Doğruluk**
- [ ] İş kuralı gereksinimle örtüşüyor mu?
- [ ] Sınır durumlar ele alınmış mı? (boş liste, ilk/son gün, çakışan tarih aralığı)
- [ ] Hata durumları anlamlı mesajla dönüyor mu?

**Güvenlik ve KVKK**
- [ ] Yetki kontrolü **veri katmanında** mı yapılıyor? (ADR-0007 §3)
- [ ] Kapsam dışı erişimde `404` mü dönüyor? (§3.5)
- [ ] Hata mesajı kullanıcıya yönelik mi, teknik ayrıntı taşıyor mu?
- [ ] Kişisel veri log'a veya hata mesajına sızıyor mu?
- [ ] Hassas alanlar `[PersonalData]` / `[Secret]` ile işaretlenmiş mi? (§3.3)
- [ ] Kişisel veri günlüğe **nesne olarak** mı veriliyor? (`{@Nesne}`, ham metin değil)
- [ ] Kişisel veri dışarı çıkıyorsa **erişim kaydı** yazılıyor mu? (§3.4)
- [ ] Dışa aktarmada **kayıt sayısı** kaydediliyor mu?
- [ ] Kullanıcı girdisi doğrulanıyor mu? (FluentValidation)
- [ ] Sır, bağlantı dizesi veya anahtar koda yazılmış mı?

**Veri**
- [ ] Yabancı anahtar ve `CHECK` kısıtları tanımlı mı?
- [ ] Tarih alanları `date` mi, zaman damgaları `timestamptz` (UTC) mi?
- [ ] Soft delete filtresi uygulanıyor mu?
- [ ] Migration geri alınabilir mi? Yıkıcı değişiklik çok adımlı mı?

**Performans**
- [ ] Listeleme sayfalanmış mı?
- [ ] **N+1 sorgu** var mı?
- [ ] Gerekli dizinler tanımlı mı?

**Bakım kolaylığı**
- [ ] Kod, çevresindeki kodla aynı üslupta mı?
- [ ] Katman ve modül sınırları korunuyor mu?
- [ ] Gereksiz soyutlama var mı? (KISS, YAGNI)
- [ ] Tekrar eden mantık var mı? (DRY)

**Değişiklik talebi belgeleri** (K-38; PR denetimi değişiklik talebi PR'ında bu listeyi iş özetinde gösterir, #494)
- [ ] Karar defterine eklenen her satırın durum hücresi kendi kararını mı gösteriyor? (T1'de KR-146 ve KR-147'nin durumları yer değiştirmişti)
- [ ] PG ve SYG başlıklarındaki "Kaynak" ve "Tasarım" satırları bu talebi ve yeni kararları anıyor mu?
- [ ] Kabul planında işaretlenen madde çalışan uygulamada mı doğrulandı? Ortam dosyasına bakmak yetmez (T1: #421)
- [ ] İzlenebilirlik matrisinde talebin değiştirdiği gereksinim satırları güncel mi?

---

## 8. Doküman kuralları

Ayrıntı: `docs/00-DOKUMAN-HARITASI.md` §4

- Teknik terimler dışında **Türkçe** yazılır.
- Kimliklendirme: `PG-`, `REQ-`, `ADR-`, `KR-`, `R-`, `TS-`
- Tarih biçimi: `YYYY-AA-GG`
- Her belgede "Son güncelleme" ve sonunda değişiklik geçmişi bulunur. Tarihli kayıt ve raporlar (`kayitlar/`, `raporlar/`), şablonlar ve ADR'ler muaftır; ADR'nin son değişiklik tarihi ADR dizinindedir. CI denetler (A21 (10), #465).
- **Sır, bağlantı dizesi veya gerçek kişisel veri örneği yazılmaz.** Tablo ve belge dosyaları (`.xlsx`, `.csv`, `.docx` …) yalnızca imzalı form kayıtları olarak `docs/33061/<süreç>/kayitlar/` altında bulunur; başka yerde CI düşer (A21 (11), #465).
- Yeni bir mimari karar `docs/sablonlar/ADR-sablonu.md` ile ADR olarak yazılır.

---

## 9. Sürümleme ve baseline

**Semantic Versioning** (`MAJOR.MINOR.PATCH`).

| Artış | Ne zaman |
|---|---|
| `PATCH` | Hata düzeltmesi |
| `MINOR` | Yeni modül veya yetenek |
| `MAJOR` | `v1.0.0` = üretime geçiş; sonrasında kırıcı değişiklik |

Kabul edilen her modül bir **MINOR sürüm**, bir **etiket (tag)** ve bir **baseline** üretir
(MAN.5, `KR-097`). Kabule sunulan sürüm `vX.Y.0-rc.N` ön sürüm etiketini alır; UAT'ye bu
etiketten kurulur (`docker/deploy-uat.sh`) ve kabul formu bu etikete atıf yapar. Etiketler
açıklamalıdır ve `CHANGELOG.md`'deki bölümle eşleşir.

Sürümün adımları (hazırlık PR'ı, etiket, UAT kurulumu, kurulum sonrası kontrol, CI kanıt özeti,
kayıt PR'ı, kabul ve modül kapanışı) tek bir kontrol listesindedir:
`docs/33061/TEC.10-gecis/surum-kontrol-listesi.md` (#218).

---

## 10. Etiketler ve issue türleri

| Ön ek | Kullanım |
|---|---|
| `tur:` | gereksinim, tasarim, gelistirme, test, dokuman, hata, degisiklik-talebi, duzeltici-faaliyet |
| `modul:` | kimlik, personel, organizasyon, izin, egitim … |
| `surec:` | TEC.2, TEC.3, TEC.5, TEC.7, TEC.8, TEC.9, TEC.10, TEC.11, TEC.13, MAN.1, MAN.2, MAN.4, MAN.5, MAN.6, MAN.8 |
| `oncelik:` | yuksek, orta, dusuk |
| `durum:` | engellendi, bilgi-bekliyor |

> **`surec:` etiketi**, bir issue'nun hangi 33061 sürecine kanıt ürettiğini gösterir.
> İzlenebilirlik matrisinin üretilmesini kolaylaştırır; boş bırakılmaz.
>
> Bir günden eski açık issue'da `tur:`, `surec:` etiketi veya milestone eksikse zamanlanmış tarama issue'ya bir kez not yazar (B6, #465).

---

## 11. Yapılmayacaklar

- ❌ `main`'e doğrudan push
- ❌ Issue'suz PR
- ❌ CI kapılarını atlayarak birleştirme
- ❌ Sır, parola veya bağlantı dizesini depoya yazma
- ❌ `--force` ile `main` geçmişini değiştirme (Dal Koruma Denetimi kayda geçirir, #463)
- ❌ Testsiz yeni yetenek
- ❌ Gerçek kişisel veriyi test verisi olarak kullanma
- ❌ Kişisel veri içeren dosyayı (Excel, döküm) depoya ekleme

---

## 12. Kuralların denetimi

Bu belgedeki her kuralın nasıl denetlendiği (CI, depo ayarı, git kancası, test, inceleme)
tek bir tabloda tutulur: [`kural-denetim-envanteri.md`](docs/33061/MAN.8-kalite-guvence/kural-denetim-envanteri.md)
(MAN.8). Otomatik denetlenmeyen her kuralın kararı orada yazılıdır: otomatikleştirilecekse issue'su,
incelemeye bırakıldıysa gerekçesi.

- Kural ekleyen veya değiştiren PR, envanterdeki satırı da aynı PR'da ekler veya günceller.
- CI, bu belgenin numaralı her bölümünün envanterde geçtiğini denetler (ADR-0011 §6 A21 (9)).

Gerekçe: Yazılı ama denetlenmeyen kural alışkanlıkla aşındı (#17, #44, #67, #438, #460).
Envanter, bir sonraki tekrarı beklemeden açıkları gösterir (#72).

---

## Değişiklik Geçmişi

| Tarih | Sürüm | Değişiklik | Yapan |
|---|---|---|---|
| 2026-09-07 | 0.1 | İlk oluşturma | Bilgi İşlem |
| 2026-09-10 | 0.2 | §3.2 kodlama dili (KR-058) ve §3.3 günlük kaydı / kişisel veri kuralları eklendi; §7 kontrol listesi genişletildi | Bilgi İşlem |
| 2026-09-10 | 0.3 | §3.4 erişim kaydı kuralları eklendi; §7 kontrol listesi genişletildi | Bilgi İşlem |
| 2026-09-10 | 0.4 | §3.5 hata fırlatma kuralları eklendi; §7 kontrol listesi genişletildi | Bilgi İşlem |
| 2026-09-10 | 0.5 | §5 milestone zorunluluğu ve `Closes`/`Refs` ayrımı eklendi (düzeltici faaliyet #17) — o gün §5.1, bugün §5.2 | Bilgi İşlem |
| 2026-09-17 | 0.6 | §5.1 **PR başlığı** kuralı eklendi; alt bölümler yeniden numaralandı (düzeltici faaliyet #44) | Bilgi İşlem |
| 2026-09-25 | 0.7 | §3.2 kodlama dilinin kabuk betiklerini, iş akışlarını ve çeviri anahtarlarını da kapsadığı açıkça yazıldı; kapsam dışı olanlar tanımlandı (düzeltici faaliyet #66) | Bilgi İşlem |
| 2026-09-25 | 0.8 | §3.2 tablosuna Dockerfile, compose, uç nokta yolları ve issue şablonu alan kimlikleri eklendi (düzeltici faaliyet #66) | Bilgi İşlem |
| 2026-09-25 | 0.9 | §3 dal adı kuralının CI'da denetlendiği yazıldı (düzeltici faaliyet #67) | Bilgi İşlem |
| 2026-09-26 | 1.0 | §3.2 kapsam dışına "uygulanmış migration adları" istisnası eklendi (PR #75 incelemesi) | Bilgi İşlem |
| 2026-09-26 | 1.1 | §3.2: kod dosyası adları istisnası kaldırıldı; kod dosyası adları da İngilizce (#81) | Bilgi İşlem |
| 2026-10-04 | 1.2 | §5 ve §6: tek kişilik düzende onay yorumu (`KR-096`, #128) | Bilgi İşlem |
| 2026-10-04 | 1.3 | §1.1 `main` kırmızıyken kuralı (#129); §9 kabul adayı etiketi (`KR-097`) | Bilgi İşlem |
| 2026-10-13 | 1.4 | §1.1: tamamlanamayan çalışmalar ve Dal Koruma Denetimi de kayda geçer; zamanlanmış `main` sağlık taraması (#208) | Bilgi İşlem |
| 2026-10-14 | 1.5 | §5: değişiklik talebinde paydaş onayı kuralı ve CI denetimi (#210) | Bilgi İşlem |
| 2026-10-14 | 1.6 | §5: etiket ve boyut kuralları CI'da; büyük PR'da onay yorumu; §6: atlanamaz maddelerin denetimi (#216) | Bilgi İşlem |
| 2026-10-15 | 1.7 | §9: sürüm kontrol listesine bağlantı (#218) | Bilgi İşlem |
| 2026-10-15 | 1.8 | §6: Tamamlanma Tanımının tek kaynağı PR şablonu; liste şablona taşındı, onay maddesi şablona eklendi (`KR-111`, #217) | Bilgi İşlem |
| 2026-11-14 | 1.9 | §5: boyut gerekçesi kendi paragrafı; büyük PR'da `İncelenen:` satırı CI'da (`KR-140`); §6: gövdenin şablona uygunluğu CI'da (#390) | Bilgi İşlem |
| 2026-11-18 | 1.10 | §5: bağlı issue'nun milestone'u CI'da; otomatik açılan kayıtlar dahil (#438) | Bilgi İşlem |
| 2026-11-20 | 1.11 | §5.2: kapatma ifadesi yalnızca "Bağlantılı issue" bölümünde; commit mesajlarında yalnızca PR'ın kapattığı issue için; CI'da (#460) | Bilgi İşlem |
| 2026-11-21 | 1.12 | §2, §5: yalnızca squash birleştirme, otomatik dal silme ve squash konu satırının PR başlığından alınması depo ayarıyla zorlanıyor; §4: issue numarası özet satırında, `Refs:` dipnotu kaldırıldı; §12: kural denetim envanteri (#72) | Bilgi İşlem |
| 2026-11-21 | 1.13 | §1.1, §5, §5.2, §11: kırmızı `main`'e özellik, gereksinim kapatma, kapılar geçmeden birleştirme ve zorla gönderim denetimde (#463) | Bilgi İşlem |
| 2026-11-21 | 1.14 | §3.3: günlük şablonunda hassas adlı ham yer tutucu mimari testinde (#464) | Bilgi İşlem |
| 2026-11-22 | 1.15 | §3.2, §4, §8, §10: ASCII tanımlayıcı, commit özeti, yaşayan belge, veri dosyası ve issue etiketleri denetimde (#465) | Bilgi İşlem |
| 2026-12-11 | 1.16 | §1.1: eski commit iptali kayıt yerine not; `main` çalışması elle iptal edilmez, takılan çalışma yordamı; sağlık taraması saatlik ve her CI bitişinde de çalışır (T1 modül sonu denetimi C-06, #492) | Bilgi İşlem |
| 2026-12-12 | 1.17 | §5: inceleme notu değişen alanları adlandırır, uyumsuzluk uyarıdır (`KR-159`); §7: değişiklik talebi belgeleri kontrol listesi (T1 modül sonu denetimi B-01, B-02, #494) | Bilgi İşlem |
